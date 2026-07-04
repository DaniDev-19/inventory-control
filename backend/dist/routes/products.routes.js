"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const products_controller_1 = require("../controllers/products.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const product_schema_1 = require("../schemas/product.schema");
const router = (0, express_1.Router)();
// Todas las rutas requieren autenticación
router.use(auth_middleware_1.verifyToken);
// Rutas de solo lectura (USER + ADMIN)
router.get('/', products_controller_1.listProducts);
router.get('/low-stock', products_controller_1.getLowStock); // ← antes de /:id para no colisionar
router.get('/:id', products_controller_1.getProduct);
// Mutaciones de producto (solo ADMIN)
router.post('/', (0, auth_middleware_1.requireRole)('ADMIN'), (0, validate_middleware_1.validate)(product_schema_1.createProductSchema), products_controller_1.createProduct);
router.put('/:id', (0, auth_middleware_1.requireRole)('ADMIN'), (0, validate_middleware_1.validate)(product_schema_1.updateProductSchema), products_controller_1.updateProduct);
router.delete('/:id', (0, auth_middleware_1.requireRole)('ADMIN'), products_controller_1.deleteProduct);
// Gestión de imágenes (solo ADMIN)
router.post('/:id/images', (0, auth_middleware_1.requireRole)('ADMIN'), (0, validate_middleware_1.validate)(product_schema_1.addImageSchema), products_controller_1.addImage);
router.delete('/:id/images/:imgId', (0, auth_middleware_1.requireRole)('ADMIN'), products_controller_1.deleteImage);
router.patch('/:id/images/:imgId/primary', (0, auth_middleware_1.requireRole)('ADMIN'), products_controller_1.setPrimaryImage);
exports.default = router;
//# sourceMappingURL=products.routes.js.map