"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = validate;
const zod_1 = require("zod");
const response_1 = require("../utils/response");
// ============================================================
// Middleware de validación con Zod
// Uso: router.post('/', validate(mySchema), controller)
// ============================================================
function validate(schema) {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            const errors = result.error instanceof zod_1.ZodError
                ? result.error.issues.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                }))
                : [];
            (0, response_1.sendError)(res, 'Datos de entrada inválidos', 400, errors);
            return;
        }
        // Reemplaza req.body con los datos parseados y tipados por Zod
        req.body = result.data;
        next();
    };
}
//# sourceMappingURL=validate.middleware.js.map