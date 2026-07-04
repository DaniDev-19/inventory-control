import { Request, Response } from 'express';
import prisma from '../config/db';
import { sendSuccess, sendError, sendPaginated } from '../utils/response';
import { logAudit } from '../middleware/audit.middleware';
import { applyMovement } from '../services/inventory.service';
import { getPaginationParams, buildPaginationMeta } from '../utils/pagination';
import { AdjustStockInput } from '../schemas/order.schema';

// ============================================================
// Movements Controller — Kardex de inventario
// GET  /api/movements                        — Listar
// GET  /api/movements/product/:productId     — Kardex por producto
// POST /api/movements/adjust                 — Ajuste manual (ADMIN)
// GET  /api/movements/export                 — Exportar Excel
// ============================================================

const MOVEMENT_INCLUDE = {
  product: { select: { id: true, code: true, name: true } },
  user:    { select: { id: true, name: true, username: true } },
  department: { select: { id: true, name: true } },
  order: { select: { id: true, orderNumber: true, type: true } },
};

export async function listMovements(req: Request, res: Response): Promise<void> {
  const { page, limit, skip } = getPaginationParams(
    req.query.page as string,
    req.query.limit as string
  );
  const { productId, type, departmentId, from, to } = req.query;

  const where: Record<string, unknown> = {};
  if (productId)    where.productId    = parseInt(String(productId), 10);
  if (type)         where.type         = String(type).toUpperCase();
  if (departmentId) where.departmentId = parseInt(String(departmentId), 10);
  if (from || to) {
    where.createdAt = {
      ...(from ? { gte: new Date(String(from)) } : {}),
      ...(to   ? { lte: new Date(String(to))   } : {}),
    };
  }

  try {
    const [total, movements] = await prisma.$transaction([
      prisma.inventoryMovement.count({ where }),
      prisma.inventoryMovement.findMany({
        where,
        include: MOVEMENT_INCLUDE,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
    ]);

    sendPaginated(res, movements, buildPaginationMeta(total, page, limit));
  } catch (err) {
    console.error('[MOVEMENTS] listMovements:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}

export async function getProductKardex(req: Request, res: Response): Promise<void> {
  const productId = parseInt(req.params.productId as string, 10);
  const { page, limit, skip } = getPaginationParams(
    req.query.page as string,
    req.query.limit as string
  );

  try {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, code: true, name: true, stock: true, minStock: true },
    });
    if (!product) { sendError(res, 'Producto no encontrado', 404); return; }

    const [total, movements] = await prisma.$transaction([
      prisma.inventoryMovement.count({ where: { productId } }),
      prisma.inventoryMovement.findMany({
        where: { productId },
        include: MOVEMENT_INCLUDE,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
    ]);

    sendSuccess(res, {
      product,
      movements,
      meta: buildPaginationMeta(total, page, limit),
    });
  } catch (err) {
    console.error('[MOVEMENTS] getProductKardex:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}

export async function adjustStock(req: Request, res: Response): Promise<void> {
  const { productId, quantity, type, concept, reference, departmentId } =
    req.body as AdjustStockInput;

  try {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, name: true, stock: true },
    });
    if (!product) { sendError(res, 'Producto no encontrado', 404); return; }

    // Para SALIDA: validar stock suficiente
    if (type === 'SALIDA' && product.stock < quantity) {
      sendError(
        res,
        `Stock insuficiente para "${product.name}". Disponible: ${product.stock}, Requerido: ${quantity}`,
        422
      );
      return;
    }

    await prisma.$transaction(async (tx: any) => {
      await applyMovement(
        {
          productId,
          userId: req.user!.id,
          type,
          quantity,
          concept,
          reference: reference ?? null,
          departmentId: departmentId ?? null,
        },
        tx
      );
    });

    await logAudit({
      userId: req.user?.id,
      action: 'ADJUST_STOCK',
      tableName: 'products',
      recordId: productId,
      description: `Ajuste manual de stock — ${type} de ${quantity} unidades en "${product.name}". Concepto: ${concept}`,
      req,
    });

    const updated = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, code: true, name: true, stock: true },
    });

    sendSuccess(res, updated, `Stock ajustado correctamente para "${product.name}"`);
  } catch (err) {
    console.error('[MOVEMENTS] adjustStock:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}

export async function exportMovementsExcel(req: Request, res: Response): Promise<void> {
  const { productId, type, departmentId, from, to } = req.query;

  const where: Record<string, unknown> = {};
  if (productId)    where.productId    = parseInt(String(productId), 10);
  if (type)         where.type         = String(type).toUpperCase();
  if (departmentId) where.departmentId = parseInt(String(departmentId), 10);
  if (from || to) {
    where.createdAt = {
      ...(from ? { gte: new Date(String(from)) } : {}),
      ...(to   ? { lte: new Date(String(to))   } : {}),
    };
  }

  try {
    const movements = await prisma.inventoryMovement.findMany({
      where,
      include: MOVEMENT_INCLUDE,
      orderBy: { createdAt: 'desc' },
      take: 10000, // límite de seguridad
    });

    const { generateMovementsExcel } = await import('../reports/movements.report');
    const buffer = await generateMovementsExcel(movements);

    const filename = `kardex-${new Date().toISOString().split('T')[0]}.xlsx`;
    res.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${filename}"`,
    });
    res.end(buffer);
  } catch (err) {
    console.error('[MOVEMENTS] exportMovementsExcel:', err);
    sendError(res, 'Error generando Excel', 500);
  }
}
