import prisma from '../config/db';

// ============================================================
// Inventory Service — Lógica central del Kardex
// Maneja movimientos de stock de forma atómica (transaccional).
// ============================================================

export interface MovementData {
  productId: number;
  userId: number;
  type: 'ENTRADA' | 'SALIDA' | 'AJUSTE';
  quantity: number;
  concept: string;
  price?: number | null;
  reference?: string | null;
  departmentId?: number | null;
  orderId?: number | null;
}

/**
 * Aplica un movimiento de stock de forma atómica.
 * Actualiza el stock del producto y crea el registro en inventory_movements.
 * Lanza error si no hay stock suficiente en una SALIDA.
 */
export async function applyMovement(
  data: MovementData,
  tx?: Parameters<Parameters<typeof prisma.$transaction>[0]>[0]
): Promise<void> {
  const client = tx ?? prisma;

  const product = await (client as typeof prisma).product.findUnique({
    where: { id: data.productId },
    select: { id: true, stock: true, name: true },
  });

  if (!product) {
    throw new Error(`Producto ID ${data.productId} no encontrado`);
  }

  let newStock: number;

  if (data.type === 'ENTRADA') {
    newStock = product.stock + data.quantity;
  } else if (data.type === 'SALIDA') {
    if (product.stock < data.quantity) {
      throw new Error(
        `Stock insuficiente para "${product.name}". Disponible: ${product.stock}, Requerido: ${data.quantity}`
      );
    }
    newStock = product.stock - data.quantity;
  } else {
    // AJUSTE — libre (puede subir o bajar)
    newStock = data.quantity; // Para ajuste, quantity representa el nuevo stock absoluto
  }

  await (client as typeof prisma).inventoryMovement.create({
    data: {
      productId: data.productId,
      userId: data.userId,
      type: data.type,
      quantity: data.quantity,
      prevStock: product.stock,
      newStock,
      concept: data.concept,
      price: data.price ?? null,
      reference: data.reference ?? null,
      departmentId: data.departmentId ?? null,
      orderId: data.orderId ?? null,
    },
  });

  await (client as typeof prisma).product.update({
    where: { id: data.productId },
    data: { stock: newStock },
  });
}
