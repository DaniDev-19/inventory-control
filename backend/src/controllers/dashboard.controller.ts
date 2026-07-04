import { Request, Response } from 'express';
import prisma from '../config/db';
import { sendSuccess, sendError } from '../utils/response';

// ============================================================
// Dashboard Controller
// GET /api/dashboard — KPIs y resumen ejecutivo del sistema
// ============================================================

export async function getDashboard(req: Request, res: Response): Promise<void> {
  try {
    // Ejecutar todas las consultas en paralelo para máxima eficiencia
    const [
      totalProducts,
      lowStockCount,
      pendingOrders,
      completedOrdersToday,
      recentMovements,
      ordersByStatus,
      topMovedProducts,
    ] = await Promise.all([
      // Total de productos activos
      prisma.product.count(),

      // Productos bajo stock mínimo (raw SQL para comparación de columnas)
      prisma.$queryRaw<[{ count: bigint }]>`
        SELECT COUNT(*) as count FROM products WHERE stock <= min_stock
      `.then((r: any) => Number(r[0].count)),

      // Órdenes pendientes
      prisma.order.count({ where: { status: 'PENDIENTE' } }),

      // Órdenes completadas hoy
      prisma.order.count({
        where: {
          status: 'COMPLETADO',
          updatedAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
        },
      }),

      // Últimos 10 movimientos de inventario
      prisma.inventoryMovement.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          product: { select: { id: true, code: true, name: true } },
          user:    { select: { id: true, name: true, username: true } },
          department: { select: { id: true, name: true } },
        },
      }),

      // Distribución de órdenes por estado
      prisma.order.groupBy({
        by: ['status'],
        _count: { status: true },
      }),

      // Top 5 productos con más movimientos (últimos 30 días)
      prisma.inventoryMovement.groupBy({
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
    const topProductIds = topMovedProducts.map((m: any) => m.productId);
    const topProducts = await prisma.product.findMany({
      where: { id: { in: topProductIds } },
      select: { id: true, code: true, name: true, stock: true },
    });

    const enrichedTopProducts = topMovedProducts.map((m: any) => ({
      ...topProducts.find((p: any) => p.id === m.productId),
      movementCount: m._count.id,
    }));

    sendSuccess(res, {
      summary: {
        totalProducts,
        lowStockCount,
        pendingOrders,
        completedOrdersToday,
      },
      ordersByStatus: ordersByStatus.map((o: any) => ({
        status: o.status,
        count: o._count.status,
      })),
      recentMovements,
      topMovedProducts: enrichedTopProducts,
    });
  } catch (err) {
    console.error('[DASHBOARD] getDashboard:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}
