import prisma from '../config/db';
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
export declare function applyMovement(data: MovementData, tx?: Parameters<Parameters<typeof prisma.$transaction>[0]>[0]): Promise<void>;
//# sourceMappingURL=inventory.service.d.ts.map