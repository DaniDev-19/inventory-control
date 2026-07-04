"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addImageSchema = exports.updateProductSchema = exports.createProductSchema = void 0;
const zod_1 = require("zod");
exports.createProductSchema = zod_1.z.object({
    code: zod_1.z.string().min(1).max(250).trim(),
    name: zod_1.z.string().min(1).max(250).trim(),
    description: zod_1.z.string().optional().nullable(),
    price: zod_1.z.number().positive().optional().nullable(),
    cost: zod_1.z.number().positive().optional().nullable(),
    offerPrice: zod_1.z.number().positive().optional().nullable(),
    stock: zod_1.z.number().int().min(0).default(0),
    minStock: zod_1.z.number().int().min(0).default(0),
    categoryId: zod_1.z.number().int().positive().optional().nullable(),
    supplierId: zod_1.z.number().int().positive().optional().nullable(),
    webView: zod_1.z.boolean().default(true),
});
exports.updateProductSchema = exports.createProductSchema.partial();
exports.addImageSchema = zod_1.z.object({
    imageUrl: zod_1.z.string().url('Debe ser una URL válida'),
    isPrimary: zod_1.z.boolean().default(false),
});
//# sourceMappingURL=product.schema.js.map