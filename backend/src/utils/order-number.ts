import prisma from '../config/db';

// ============================================================
// Generador de números correlativos de órdenes
// Formato: ORD-YYYYMM-XXXX  (Ej: ORD-202507-0042)
// ============================================================

export async function generateOrderNumber(): Promise<string> {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const prefix = `ORD-${year}${month}-`;

  // Busca el último número del mes actual
  const last = await prisma.order.findFirst({
    where: { orderNumber: { startsWith: prefix } },
    orderBy: { id: 'desc' },
    select: { orderNumber: true },
  });

  let sequence = 1;
  if (last) {
    const parts = last.orderNumber.split('-');
    sequence = parseInt(parts[parts.length - 1], 10) + 1;
  }

  return `${prefix}${String(sequence).padStart(4, '0')}`;
}
