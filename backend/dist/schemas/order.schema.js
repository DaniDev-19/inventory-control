"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.adjustStockSchema = exports.createOrderSchema = void 0;
const zod_1 = require("zod");
const orderItemSchema = zod_1.z.object({
    productId: zod_1.z.number().int().positive(),
    quantity: zod_1.z.number().int().min(1, 'La cantidad debe ser al menos 1'),
    price: zod_1.z.number().positive().optional().nullable(),
});
exports.createOrderSchema = zod_1.z.object({
    type: zod_1.z.enum(['ENTRADA', 'SALIDA']),
    departmentId: zod_1.z.number().int().positive().optional().nullable(),
    supplierId: zod_1.z.number().int().positive().optional().nullable(),
    items: zod_1.z
        .array(orderItemSchema)
        .min(1, 'La orden debe tener al menos un artículo'),
});
exports.adjustStockSchema = zod_1.z.object({
    productId: zod_1.z.number().int().positive(),
    quantity: zod_1.z.number().int().min(1),
    type: zod_1.z.enum(['ENTRADA', 'SALIDA', 'AJUSTE']),
    concept: zod_1.z.string().min(1).max(100).trim(),
    reference: zod_1.z.string().max(50).optional().nullable(),
    departmentId: zod_1.z.number().int().positive().optional().nullable(),
});
//# sourceMappingURL=order.schema.js.map