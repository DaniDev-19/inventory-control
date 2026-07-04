"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const orders_controller_1 = require("../controllers/orders.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const order_schema_1 = require("../schemas/order.schema");
const router = (0, express_1.Router)();
// Todas las rutas requieren autenticación
router.use(auth_middleware_1.verifyToken);
// Lectura (USER + ADMIN)
router.get('/', orders_controller_1.listOrders);
router.get('/:id', orders_controller_1.getOrder);
router.get('/:id/pdf', orders_controller_1.exportOrderPdf);
// Crear orden (USER + ADMIN pueden crear)
router.post('/', (0, validate_middleware_1.validate)(order_schema_1.createOrderSchema), orders_controller_1.createOrder);
// Acciones de estado (solo ADMIN)
router.patch('/:id/complete', (0, auth_middleware_1.requireRole)('ADMIN'), orders_controller_1.completeOrder);
router.patch('/:id/cancel', (0, auth_middleware_1.requireRole)('ADMIN'), orders_controller_1.cancelOrder);
exports.default = router;
//# sourceMappingURL=orders.routes.js.map