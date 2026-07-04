"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateOrderNumber = generateOrderNumber;
const db_1 = __importDefault(require("../config/db"));
// ============================================================
// Generador de números correlativos de órdenes
// Formato: ORD-YYYYMM-XXXX  (Ej: ORD-202507-0042)
// ============================================================
async function generateOrderNumber() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const prefix = `ORD-${year}${month}-`;
    // Busca el último número del mes actual
    const last = await db_1.default.order.findFirst({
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
//# sourceMappingURL=order-number.js.map