"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listOrders = listOrders;
exports.getOrder = getOrder;
exports.createOrder = createOrder;
exports.completeOrder = completeOrder;
exports.cancelOrder = cancelOrder;
exports.exportOrderPdf = exportOrderPdf;
const db_1 = __importDefault(require("../config/db"));
const response_1 = require("../utils/response");
const audit_middleware_1 = require("../middleware/audit.middleware");
const inventory_service_1 = require("../services/inventory.service");
const order_number_1 = require("../utils/order-number");
// ============================================================
// Orders Controller
// GET    /api/orders              — Listar órdenes
// GET    /api/orders/:id          — Detalle de orden
// POST   /api/orders              — Crear orden (PENDIENTE)
// PATCH  /api/orders/:id/complete — Completar → mueve stock
// PATCH  /api/orders/:id/cancel   — Cancelar orden
// GET    /api/orders/:id/pdf      — Exportar PDF
// ============================================================
const ORDER_INCLUDE = {
    user: { select: { id: true, name: true, username: true } },
    department: { select: { id: true, name: true } },
    supplier: { select: { id: true, name: true } },
    items: {
        include: {
            product: {
                select: { id: true, code: true, name: true, stock: true },
            },
        },
    },
};
async function listOrders(req, res) {
    const { type, status, departmentId, supplierId, from, to, page = '1', limit = '20' } = req.query;
    const pageNum = Math.max(1, parseInt(String(page), 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(String(limit), 10)));
    const skip = (pageNum - 1) * limitNum;
    const where = {};
    if (type)
        where.type = String(type).toUpperCase();
    if (status)
        where.status = String(status).toUpperCase();
    if (departmentId)
        where.departmentId = parseInt(String(departmentId), 10);
    if (supplierId)
        where.supplierId = parseInt(String(supplierId), 10);
    if (from || to) {
        where.createdAt = {
            ...(from ? { gte: new Date(String(from)) } : {}),
            ...(to ? { lte: new Date(String(to)) } : {}),
        };
    }
    try {
        const [total, orders] = await db_1.default.$transaction([
            db_1.default.order.count({ where }),
            db_1.default.order.findMany({
                where,
                include: ORDER_INCLUDE,
                orderBy: { createdAt: 'desc' },
                skip,
                take: limitNum,
            }),
        ]);
        (0, response_1.sendSuccess)(res, { data: orders, meta: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) } });
    }
    catch (err) {
        console.error('[ORDERS] listOrders:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
async function getOrder(req, res) {
    const id = parseInt(req.params.id, 10);
    try {
        const order = await db_1.default.order.findUnique({ where: { id }, include: ORDER_INCLUDE });
        if (!order) {
            (0, response_1.sendError)(res, 'Orden no encontrada', 404);
            return;
        }
        (0, response_1.sendSuccess)(res, order);
    }
    catch (err) {
        console.error('[ORDERS] getOrder:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
async function createOrder(req, res) {
    const { type, departmentId, supplierId, items } = req.body;
    try {
        // Validar que todos los productos existen
        const productIds = items.map((i) => i.productId);
        const products = await db_1.default.product.findMany({
            where: { id: { in: productIds } },
            select: { id: true, name: true, stock: true },
        });
        if (products.length !== productIds.length) {
            const foundIds = products.map((p) => p.id);
            const missing = productIds.filter((id) => !foundIds.includes(id));
            (0, response_1.sendError)(res, `Productos no encontrados: IDs ${missing.join(', ')}`, 404);
            return;
        }
        // Pre-validación de stock para órdenes de SALIDA
        if (type === 'SALIDA') {
            for (const item of items) {
                const prod = products.find((p) => p.id === item.productId);
                if (prod.stock < item.quantity) {
                    (0, response_1.sendError)(res, `Stock insuficiente para "${prod.name}". Disponible: ${prod.stock}, Requerido: ${item.quantity}`, 422);
                    return;
                }
            }
        }
        const orderNumber = await (0, order_number_1.generateOrderNumber)();
        const order = await db_1.default.order.create({
            data: {
                orderNumber,
                type,
                status: 'PENDIENTE',
                departmentId: departmentId ?? null,
                supplierId: supplierId ?? null,
                userId: req.user.id,
                items: {
                    create: items.map((item) => ({
                        productId: item.productId,
                        quantity: item.quantity,
                        price: item.price ?? null,
                    })),
                },
            },
            include: ORDER_INCLUDE,
        });
        await (0, audit_middleware_1.logAudit)({
            userId: req.user?.id,
            action: 'CREATE_ORDER',
            tableName: 'orders',
            recordId: order.id,
            description: `Orden creada: ${order.orderNumber} (${type}) — ${items.length} ítem(s)`,
            req,
        });
        (0, response_1.sendSuccess)(res, order, `Orden ${order.orderNumber} creada correctamente`, 201);
    }
    catch (err) {
        console.error('[ORDERS] createOrder:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
async function completeOrder(req, res) {
    const id = parseInt(req.params.id, 10);
    try {
        const order = await db_1.default.order.findUnique({
            where: { id },
            include: { items: { include: { product: true } }, department: true, supplier: true },
        });
        if (!order) {
            (0, response_1.sendError)(res, 'Orden no encontrada', 404);
            return;
        }
        if (order.status !== 'PENDIENTE') {
            (0, response_1.sendError)(res, `No se puede completar una orden en estado: ${order.status}`, 409);
            return;
        }
        // Pre-validación de stock para órdenes de SALIDA (doble check antes de la transacción)
        if (order.type === 'SALIDA') {
            for (const item of order.items) {
                if (item.product.stock < item.quantity) {
                    (0, response_1.sendError)(res, `Stock insuficiente para "${item.product.name}". Disponible: ${item.product.stock}, Requerido: ${item.quantity}`, 422);
                    return;
                }
            }
        }
        // Ejecutar todo en una sola transacción atómica
        await db_1.default.$transaction(async (tx) => {
            for (const item of order.items) {
                await (0, inventory_service_1.applyMovement)({
                    productId: item.productId,
                    userId: req.user.id,
                    type: order.type,
                    quantity: item.quantity,
                    price: item.price ? Number(item.price) : null,
                    concept: order.type === 'ENTRADA'
                        ? `Ingreso por orden ${order.orderNumber}${order.supplier ? ` — ${order.supplier.name}` : ''}`
                        : `Despacho por orden ${order.orderNumber}${order.department ? ` — ${order.department.name}` : ''}`,
                    departmentId: order.departmentId,
                    orderId: order.id,
                }, tx);
            }
            await tx.order.update({
                where: { id },
                data: { status: 'COMPLETADO' },
            });
        });
        await (0, audit_middleware_1.logAudit)({
            userId: req.user?.id,
            action: 'COMPLETE_ORDER',
            tableName: 'orders',
            recordId: id,
            description: `Orden completada: ${order.orderNumber} — stock actualizado para ${order.items.length} producto(s)`,
            req,
        });
        const updated = await db_1.default.order.findUnique({ where: { id }, include: ORDER_INCLUDE });
        (0, response_1.sendSuccess)(res, updated, `Orden ${order.orderNumber} completada. Stock actualizado.`);
    }
    catch (err) {
        if (err instanceof Error && err.message.includes('Stock insuficiente')) {
            (0, response_1.sendError)(res, err.message, 422);
            return;
        }
        console.error('[ORDERS] completeOrder:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
async function cancelOrder(req, res) {
    const id = parseInt(req.params.id, 10);
    try {
        const order = await db_1.default.order.findUnique({ where: { id } });
        if (!order) {
            (0, response_1.sendError)(res, 'Orden no encontrada', 404);
            return;
        }
        if (order.status === 'COMPLETADO') {
            (0, response_1.sendError)(res, 'No se puede cancelar una orden ya completada', 409);
            return;
        }
        if (order.status === 'CANCELADO') {
            (0, response_1.sendError)(res, 'La orden ya está cancelada', 409);
            return;
        }
        await db_1.default.order.update({ where: { id }, data: { status: 'CANCELADO' } });
        await (0, audit_middleware_1.logAudit)({
            userId: req.user?.id,
            action: 'CANCEL_ORDER',
            tableName: 'orders',
            recordId: id,
            description: `Orden cancelada: ${order.orderNumber}`,
            req,
        });
        (0, response_1.sendSuccess)(res, null, `Orden ${order.orderNumber} cancelada`);
    }
    catch (err) {
        console.error('[ORDERS] cancelOrder:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
async function exportOrderPdf(req, res) {
    const id = parseInt(req.params.id, 10);
    try {
        const order = await db_1.default.order.findUnique({ where: { id }, include: ORDER_INCLUDE });
        if (!order) {
            (0, response_1.sendError)(res, 'Orden no encontrada', 404);
            return;
        }
        const { generateOrderPdf } = await Promise.resolve().then(() => __importStar(require('../services/pdf.service')));
        const pdfBuffer = await generateOrderPdf(order);
        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="orden-${order.orderNumber}.pdf"`,
            'Content-Length': pdfBuffer.length,
        });
        res.end(pdfBuffer);
    }
    catch (err) {
        console.error('[ORDERS] exportOrderPdf:', err);
        (0, response_1.sendError)(res, 'Error generando PDF', 500);
    }
}
//# sourceMappingURL=orders.controller.js.map