"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const users_controller_1 = require("../controllers/users.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const auth_middleware_2 = require("../middleware/auth.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const user_schema_1 = require("../schemas/user.schema");
const router = (0, express_1.Router)();
// Todas las rutas de usuarios requieren autenticación y rol ADMIN
router.use(auth_middleware_1.verifyToken, (0, auth_middleware_2.requireRole)('ADMIN'));
router.get('/', users_controller_1.listUsers);
router.get('/:id', users_controller_1.getUser);
router.post('/', (0, validate_middleware_1.validate)(user_schema_1.createUserSchema), users_controller_1.createUser);
router.put('/:id', (0, validate_middleware_1.validate)(user_schema_1.updateUserSchema), users_controller_1.updateUser);
router.patch('/:id/status', (0, validate_middleware_1.validate)(user_schema_1.updateStatusSchema), users_controller_1.updateUserStatus);
exports.default = router;
//# sourceMappingURL=users.routes.js.map