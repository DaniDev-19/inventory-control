"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDashboard = getDashboard;
const db_1 = __importDefault(require("../config/db"));
const response_1 = require("../utils/response");
// ============================================================
// Dashboard Controller
// GET /api/dashboard — KPIs y resumen ejecutivo del sistema
// ============================================================
async function getDashboard(req, res) {
    try {
        // Ejecutar todas las consultas en paralelo para máxima eficiencia
        const [totalProducts, lowStockCount, pendingOrders, completedOrdersToday, recentMovements, ordersByStatus, topMovedProducts,] = await Promise.all([
            // Total de productos activos
            db_1.default.product.count(),
            // Productos bajo stock mínimo (raw SQL para comparación de columnas)
            db_1.default.$queryRaw `
        SELECT COUNT(*) as count FROM products WHERE stock <= min_stock
      `.then((r) => Number(r[0].count)),
            // Órdenes pendientes
            db_1.default.order.count({ where: { status: 'PENDIENTE' } }),
            // Órdenes completadas hoy
            db_1.default.order.count({
                where: {
                    status: 'COMPLETADO',
                    updatedAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
                },
            }),
            // Últimos 10 movimientos de inventario
            db_1.default.inventoryMovement.findMany({
                take: 10,
                orderBy: { createdAt: 'desc' },
                include: {
                    product: { select: { id: true, code: true, name: true } },
                    user: { select: { id: true, name: true, username: true } },
                    department: { select: { id: true, name: true } },
                },
            }),
            // Distribución de órdenes por estado
            db_1.default.order.groupBy({
                by: ['status'],
                _count: { status: true },
            }),
            // Top 5 productos con más movimientos (últimos 30 días)
            db_1.default.inventoryMovement.groupBy({
                by: ['productId'],
                _count: { id: true },
                where: {
                    createdAt: {
                        gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
                    },
                },
                orderBy: { _count: { id: 'desc' } },
                take: 5,
            }),
        ]);
        // Enriquecer top moved products con nombres
        const topProductIds = topMovedProducts.map((m) => m.productId);
        const topProducts = await db_1.default.product.findMany({
            where: { id: { in: topProductIds } },
            select: { id: true, code: true, name: true, stock: true },
        });
        const enrichedTopProducts = topMovedProducts.map((m) => ({
            ...topProducts.find((p) => p.id === m.productId),
            movementCount: m._count.id,
        }));
        (0, response_1.sendSuccess)(res, {
            summary: {
                totalProducts,
                lowStockCount,
                pendingOrders,
                completedOrdersToday,
            },
            ordersByStatus: ordersByStatus.map((o) => ({
                status: o.status,
                count: o._count.status,
            })),
            recentMovements,
            topMovedProducts: enrichedTopProducts,
        });
    }
    catch (err) {
        console.error('[DASHBOARD] getDashboard:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
//# sourceMappingURL=dashboard.controller.js.map