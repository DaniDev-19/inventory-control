"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const movements_controller_1 = require("../controllers/movements.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const order_schema_1 = require("../schemas/order.schema");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.verifyToken);
// Lectura (USER + ADMIN)
router.get('/', movements_controller_1.listMovements);
router.get('/export', movements_controller_1.exportMovementsExcel);
router.get('/product/:productId', movements_controller_1.getProductKardex);
// Ajuste manual (solo ADMIN)
router.post('/adjust', (0, auth_middleware_1.requireRole)('ADMIN'), (0, validate_middleware_1.validate)(order_schema_1.adjustStockSchema), movements_controller_1.adjustStock);
exports.default = router;
//# sourceMappingURL=movements.routes.js.map