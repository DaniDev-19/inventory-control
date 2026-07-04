"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_controller_1 = require("../controllers/auth.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const auth_schema_1 = require("../schemas/auth.schema");
const router = (0, express_1.Router)();
// POST /api/auth/login
router.post('/login', (0, validate_middleware_1.validate)(auth_schema_1.loginSchema), auth_controller_1.login);
// POST /api/auth/logout  — requiere JWT válido
router.post('/logout', auth_middleware_1.verifyToken, auth_controller_1.logout);
// GET  /api/auth/me      — datos del usuario autenticado
router.get('/me', auth_middleware_1.verifyToken, auth_controller_1.me);
exports.default = router;
//# sourceMappingURL=auth.routes.js.map