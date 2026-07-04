"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.applyMovement = applyMovement;
const db_1 = __importDefault(require("../config/db"));
/**
 * Aplica un movimiento de stock de forma atómica.
 * Actualiza el stock del producto y crea el registro en inventory_movements.
 * Lanza error si no hay stock suficiente en una SALIDA.
 */
async function applyMovement(data, tx) {
    const client = tx ?? db_1.default;
    const product = await client.product.findUnique({
        where: { id: data.productId },
        select: { id: true, stock: true, name: true },
    });
    if (!product) {
        throw new Error(`Producto ID ${data.productId} no encontrado`);
    }
    let newStock;
    if (data.type === 'ENTRADA') {
        newStock = product.stock + data.quantity;
    }
    else if (data.type === 'SALIDA') {
        if (product.stock < data.quantity) {
            throw new Error(`Stock insuficiente para "${product.name}". Disponible: ${product.stock}, Requerido: ${data.quantity}`);
        }
        newStock = product.stock - data.quantity;
    }
    else {
        // AJUSTE — libre (puede subir o bajar)
        newStock = data.quantity; // Para ajuste, quantity representa el nuevo stock absoluto
    }
    await client.inventoryMovement.create({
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
    await client.product.update({
        where: { id: data.productId },
        data: { stock: newStock },
    });
}
//# sourceMappingURL=inventory.service.js.map