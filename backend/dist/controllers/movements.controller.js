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
exports.listMovements = listMovements;
exports.getProductKardex = getProductKardex;
exports.adjustStock = adjustStock;
exports.exportMovementsExcel = exportMovementsExcel;
const db_1 = __importDefault(require("../config/db"));
const response_1 = require("../utils/response");
const audit_middleware_1 = require("../middleware/audit.middleware");
const inventory_service_1 = require("../services/inventory.service");
const pagination_1 = require("../utils/pagination");
// ============================================================
// Movements Controller — Kardex de inventario
// GET  /api/movements                        — Listar
// GET  /api/movements/product/:productId     — Kardex por producto
// POST /api/movements/adjust                 — Ajuste manual (ADMIN)
// GET  /api/movements/export                 — Exportar Excel
// ============================================================
const MOVEMENT_INCLUDE = {
    product: { select: { id: true, code: true, name: true } },
    user: { select: { id: true, name: true, username: true } },
    department: { select: { id: true, name: true } },
    order: { select: { id: true, orderNumber: true, type: true } },
};
async function listMovements(req, res) {
    const { page, limit, skip } = (0, pagination_1.getPaginationParams)(req.query.page, req.query.limit);
    const { productId, type, departmentId, from, to } = req.query;
    const where = {};
    if (productId)
        where.productId = parseInt(String(productId), 10);
    if (type)
        where.type = String(type).toUpperCase();
    if (departmentId)
        where.departmentId = parseInt(String(departmentId), 10);
    if (from || to) {
        where.createdAt = {
            ...(from ? { gte: new Date(String(from)) } : {}),
            ...(to ? { lte: new Date(String(to)) } : {}),
        };
    }
    try {
        const [total, movements] = await db_1.default.$transaction([
            db_1.default.inventoryMovement.count({ where }),
            db_1.default.inventoryMovement.findMany({
                where,
                include: MOVEMENT_INCLUDE,
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
        ]);
        (0, response_1.sendPaginated)(res, movements, (0, pagination_1.buildPaginationMeta)(total, page, limit));
    }
    catch (err) {
        console.error('[MOVEMENTS] listMovements:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
async function getProductKardex(req, res) {
    const productId = parseInt(req.params.productId, 10);
    const { page, limit, skip } = (0, pagination_1.getPaginationParams)(req.query.page, req.query.limit);
    try {
        const product = await db_1.default.product.findUnique({
            where: { id: productId },
            select: { id: true, code: true, name: true, stock: true, minStock: true },
        });
        if (!product) {
            (0, response_1.sendError)(res, 'Producto no encontrado', 404);
            return;
        }
        const [total, movements] = await db_1.default.$transaction([
            db_1.default.inventoryMovement.count({ where: { productId } }),
            db_1.default.inventoryMovement.findMany({
                where: { productId },
                include: MOVEMENT_INCLUDE,
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
        ]);
        (0, response_1.sendSuccess)(res, {
            product,
            movements,
            meta: (0, pagination_1.buildPaginationMeta)(total, page, limit),
        });
    }
    catch (err) {
        console.error('[MOVEMENTS] getProductKardex:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
async function adjustStock(req, res) {
    const { productId, quantity, type, concept, reference, departmentId } = req.body;
    try {
        const product = await db_1.default.product.findUnique({
            where: { id: productId },
            select: { id: true, name: true, stock: true },
        });
        if (!product) {
            (0, response_1.sendError)(res, 'Producto no encontrado', 404);
            return;
        }
        // Para SALIDA: validar stock suficiente
        if (type === 'SALIDA' && product.stock < quantity) {
            (0, response_1.sendError)(res, `Stock insuficiente para "${product.name}". Disponible: ${product.stock}, Requerido: ${quantity}`, 422);
            return;
        }
        await db_1.default.$transaction(async (tx) => {
            await (0, inventory_service_1.applyMovement)({
                productId,
                userId: req.user.id,
                type,
                quantity,
                concept,
                reference: reference ?? null,
                departmentId: departmentId ?? null,
            }, tx);
        });
        await (0, audit_middleware_1.logAudit)({
            userId: req.user?.id,
            action: 'ADJUST_STOCK',
            tableName: 'products',
            recordId: productId,
            description: `Ajuste manual de stock — ${type} de ${quantity} unidades en "${product.name}". Concepto: ${concept}`,
            req,
        });
        const updated = await db_1.default.product.findUnique({
            where: { id: productId },
            select: { id: true, code: true, name: true, stock: true },
        });
        (0, response_1.sendSuccess)(res, updated, `Stock ajustado correctamente para "${product.name}"`);
    }
    catch (err) {
        console.error('[MOVEMENTS] adjustStock:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
async function exportMovementsExcel(req, res) {
    const { productId, type, departmentId, from, to } = req.query;
    const where = {};
    if (productId)
        where.productId = parseInt(String(productId), 10);
    if (type)
        where.type = String(type).toUpperCase();
    if (departmentId)
        where.departmentId = parseInt(String(departmentId), 10);
    if (from || to) {
        where.createdAt = {
            ...(from ? { gte: new Date(String(from)) } : {}),
            ...(to ? { lte: new Date(String(to)) } : {}),
        };
    }
    try {
        const movements = await db_1.default.inventoryMovement.findMany({
            where,
            include: MOVEMENT_INCLUDE,
            orderBy: { createdAt: 'desc' },
            take: 10000, // límite de seguridad
        });
        const { generateMovementsExcel } = await Promise.resolve().then(() => __importStar(require('../reports/movements.report')));
        const buffer = await generateMovementsExcel(movements);
        const filename = `kardex-${new Date().toISOString().split('T')[0]}.xlsx`;
        res.set({
            'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition': `attachment; filename="${filename}"`,
        });
        res.end(buffer);
    }
    catch (err) {
        console.error('[MOVEMENTS] exportMovementsExcel:', err);
        (0, response_1.sendError)(res, 'Error generando Excel', 500);
    }
}
//# sourceMappingURL=movements.controller.js.map