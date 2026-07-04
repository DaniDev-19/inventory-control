"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateStatusSchema = exports.updateUserSchema = exports.createUserSchema = void 0;
const zod_1 = require("zod");
const baseUser = {
    username: zod_1.z.string().min(3).max(50).trim(),
    email: zod_1.z.string().email().optional().nullable(),
    name: zod_1.z.string().max(100).optional().nullable(),
    role: zod_1.z.enum(['ADMIN', 'USER']).default('USER'),
};
exports.createUserSchema = zod_1.z.object({
    ...baseUser,
    password: zod_1.z.string().min(6, 'La contraseña debe tener mínimo 6 caracteres'),
});
exports.updateUserSchema = zod_1.z.object({
    email: zod_1.z.string().email().optional().nullable(),
    name: zod_1.z.string().max(100).optional().nullable(),
    role: zod_1.z.enum(['ADMIN', 'USER']).optional(),
    password: zod_1.z.string().min(6).optional(),
});
exports.updateStatusSchema = zod_1.z.object({
    status: zod_1.z.boolean(),
});
//# sourceMappingURL=user.schema.js.map