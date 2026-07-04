"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginSchema = void 0;
const zod_1 = require("zod");
exports.loginSchema = zod_1.z.object({
    username: zod_1.z.string().min(1, 'El username es requerido').trim(),
    password: zod_1.z.string().min(1, 'La contraseña es requerida'),
});
//# sourceMappingURL=auth.schema.js.map