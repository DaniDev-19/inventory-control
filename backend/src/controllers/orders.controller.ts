import { Request, Response } from 'express';
import prisma from '../config/db';
import { sendSuccess, sendError } from '../utils/response';
import { logAudit } from '../middleware/audit.middleware';
import { applyMovement } from '../services/inventory.service';
import { generateOrderNumber } from '../utils/order-number';
import { CreateOrderInput } from '../schemas/order.schema';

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

export async function listOrders(req: Request, res: Response): Promise<void> {
  const { type, status, departmentId, supplierId, from, to, page = '1', limit = '20' } = req.query;

  const pageNum = Math.max(1, parseInt(String(page), 10));
  const limitNum = Math.min(100, Math.max(1, parseInt(String(limit), 10)));
  const skip = (pageNum - 1) * limitNum;

  const where: Record<string, unknown> = {};
  if (type)         where.type = String(type).toUpperCase();
  if (status)       where.status = String(status).toUpperCase();
  if (departmentId) where.departmentId = parseInt(String(departmentId), 10);
  if (supplierId)   where.supplierId   = parseInt(String(supplierId), 10);
  if (from || to) {
    where.createdAt = {
      ...(from ? { gte: new Date(String(from)) } : {}),
      ...(to   ? { lte: new Date(String(to))   } : {}),
    };
  }

  try {
    const [total, orders] = await prisma.$transaction([
      prisma.order.count({ where }),
      prisma.order.findMany({
        where,
        include: ORDER_INCLUDE,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum,
      }),
    ]);

    sendSuccess(res, { data: orders, meta: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) } });
  } catch (err) {
    console.error('[ORDERS] listOrders:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}

export async function getOrder(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.id as string, 10);
  try {
    const order = await prisma.order.findUnique({ where: { id }, include: ORDER_INCLUDE });
    if (!order) { sendError(res, 'Orden no encontrada', 404); return; }
    sendSuccess(res, order);
  } catch (err) {
    console.error('[ORDERS] getOrder:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}

export async function createOrder(req: Request, res: Response): Promise<void> {
  const { type, departmentId, supplierId, items } = req.body as CreateOrderInput;

  try {
    // Validar que todos los productos existen
    const productIds = items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, name: true, stock: true },
    });

    if (products.length !== productIds.length) {
      const foundIds = products.map((p: any) => p.id);
      const missing = productIds.filter((id) => !foundIds.includes(id));
      sendError(res, `Productos no encontrados: IDs ${missing.join(', ')}`, 404);
      return;
    }

    // Pre-validación de stock para órdenes de SALIDA
    if (type === 'SALIDA') {
      for (const item of items) {
        const prod = products.find((p: any) => p.id === item.productId)!;
        if (prod.stock < item.quantity) {
          sendError(
            res,
            `Stock insuficiente para "${prod.name}". Disponible: ${prod.stock}, Requerido: ${item.quantity}`,
            422
          );
          return;
        }
      }
    }

    const orderNumber = await generateOrderNumber();

    const order = await prisma.order.create({
      data: {
        orderNumber,
        type,
        status: 'PENDIENTE',
        departmentId: departmentId ?? null,
        supplierId: supplierId ?? null,
        userId: req.user!.id,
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

    await logAudit({
      userId: req.user?.id,
      action: 'CREATE_ORDER',
      tableName: 'orders',
      recordId: order.id,
      description: `Orden creada: ${order.orderNumber} (${type}) — ${items.length} ítem(s)`,
      req,
    });

    sendSuccess(res, order, `Orden ${order.orderNumber} creada correctamente`, 201);
  } catch (err) {
    console.error('[ORDERS] createOrder:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}

export async function completeOrder(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.id as string, 10);

  try {
    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: { include: { product: true } }, department: true, supplier: true },
    });

    if (!order) { sendError(res, 'Orden no encontrada', 404); return; }
    if (order.status !== 'PENDIENTE') {
      sendError(res, `No se puede completar una orden en estado: ${order.status}`, 409);
      return;
    }

    // Pre-validación de stock para órdenes de SALIDA (doble check antes de la transacción)
    if (order.type === 'SALIDA') {
      for (const item of order.items) {
        if (item.product.stock < item.quantity) {
          sendError(
            res,
            `Stock insuficiente para "${item.product.name}". Disponible: ${item.product.stock}, Requerido: ${item.quantity}`,
            422
          );
          return;
        }
      }
    }

    // Ejecutar todo en una sola transacción atómica
    await prisma.$transaction(async (tx: any) => {
      for (const item of order.items) {
        await applyMovement(
          {
            productId: item.productId,
            userId: req.user!.id,
            type: order.type as 'ENTRADA' | 'SALIDA',
            quantity: item.quantity,
            price: item.price ? Number(item.price) : null,
            concept:
              order.type === 'ENTRADA'
                ? `Ingreso por orden ${order.orderNumber}${order.supplier ? ` — ${order.supplier.name}` : ''}`
                : `Despacho por orden ${order.orderNumber}${order.department ? ` — ${order.department.name}` : ''}`,
            departmentId: order.departmentId,
            orderId: order.id,
          },
          tx
        );
      }

      await tx.order.update({
        where: { id },
        data: { status: 'COMPLETADO' },
      });
    });

    await logAudit({
      userId: req.user?.id,
      action: 'COMPLETE_ORDER',
      tableName: 'orders',
      recordId: id,
      description: `Orden completada: ${order.orderNumber} — stock actualizado para ${order.items.length} producto(s)`,
      req,
    });

    const updated = await prisma.order.findUnique({ where: { id }, include: ORDER_INCLUDE });
    sendSuccess(res, updated, `Orden ${order.orderNumber} completada. Stock actualizado.`);
  } catch (err: any) {
    if (err instanceof Error && err.message.includes('Stock insuficiente')) {
      sendError(res, err.message, 422);
      return;
    }
    console.error('[ORDERS] completeOrder:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}

export async function cancelOrder(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.id as string, 10);

  try {
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) { sendError(res, 'Orden no encontrada', 404); return; }
    if (order.status === 'COMPLETADO') {
      sendError(res, 'No se puede cancelar una orden ya completada', 409);
      return;
    }
    if (order.status === 'CANCELADO') {
      sendError(res, 'La orden ya está cancelada', 409);
      return;
    }

    await prisma.order.update({ where: { id }, data: { status: 'CANCELADO' } });

    await logAudit({
      userId: req.user?.id,
      action: 'CANCEL_ORDER',
      tableName: 'orders',
      recordId: id,
      description: `Orden cancelada: ${order.orderNumber}`,
      req,
    });

    sendSuccess(res, null, `Orden ${order.orderNumber} cancelada`);
  } catch (err) {
    console.error('[ORDERS] cancelOrder:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}

export async function exportOrderPdf(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.id as string, 10);

  try {
    const order = await prisma.order.findUnique({ where: { id }, include: ORDER_INCLUDE });
    if (!order) { sendError(res, 'Orden no encontrada', 404); return; }

    const { generateOrderPdf } = await import('../services/pdf.service');
    const pdfBuffer = await generateOrderPdf(order);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="orden-${order.orderNumber}.pdf"`,
      'Content-Length': pdfBuffer.length,
    });
    res.end(pdfBuffer);
  } catch (err) {
    console.error('[ORDERS] exportOrderPdf:', err);
    sendError(res, 'Error generando PDF', 500);
  }
}
