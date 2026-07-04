"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.departmentsRouter = exports.suppliersRouter = exports.categoriesRouter = void 0;
const express_1 = require("express");
const catalog_controller_1 = require("../controllers/catalog.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const catalog_schema_1 = require("../schemas/catalog.schema");
// ── Categories ──────────────────────────────────────────────
const categoriesRouter = (0, express_1.Router)();
exports.categoriesRouter = categoriesRouter;
const cat = (0, catalog_controller_1.makeCatalogController)('category', 'categories', 'Categoría');
categoriesRouter.use(auth_middleware_1.verifyToken);
categoriesRouter.get('/', cat.list);
categoriesRouter.get('/:id', cat.getOne);
categoriesRouter.post('/', (0, auth_middleware_1.requireRole)('ADMIN'), (0, validate_middleware_1.validate)(catalog_schema_1.createCatalogSchema), cat.create);
categoriesRouter.put('/:id', (0, auth_middleware_1.requireRole)('ADMIN'), (0, validate_middleware_1.validate)(catalog_schema_1.updateCatalogSchema), cat.update);
categoriesRouter.delete('/:id', (0, auth_middleware_1.requireRole)('ADMIN'), cat.remove);
// ── Suppliers ───────────────────────────────────────────────
const suppliersRouter = (0, express_1.Router)();
exports.suppliersRouter = suppliersRouter;
const sup = (0, catalog_controller_1.makeCatalogController)('supplier', 'suppliers', 'Proveedor');
suppliersRouter.use(auth_middleware_1.verifyToken);
suppliersRouter.get('/', sup.list);
suppliersRouter.get('/:id', sup.getOne);
suppliersRouter.post('/', (0, auth_middleware_1.requireRole)('ADMIN'), (0, validate_middleware_1.validate)(catalog_schema_1.createCatalogSchema), sup.create);
suppliersRouter.put('/:id', (0, auth_middleware_1.requireRole)('ADMIN'), (0, validate_middleware_1.validate)(catalog_schema_1.updateCatalogSchema), sup.update);
suppliersRouter.delete('/:id', (0, auth_middleware_1.requireRole)('ADMIN'), sup.remove);
// ── Departments ─────────────────────────────────────────────
const departmentsRouter = (0, express_1.Router)();
exports.departmentsRouter = departmentsRouter;
const dep = (0, catalog_controller_1.makeCatalogController)('department', 'departments', 'Departamento');
departmentsRouter.use(auth_middleware_1.verifyToken);
departmentsRouter.get('/', dep.list);
departmentsRouter.get('/:id', dep.getOne);
departmentsRouter.post('/', (0, auth_middleware_1.requireRole)('ADMIN'), (0, validate_middleware_1.validate)(catalog_schema_1.createCatalogSchema), dep.create);
departmentsRouter.put('/:id', (0, auth_middleware_1.requireRole)('ADMIN'), (0, validate_middleware_1.validate)(catalog_schema_1.updateCatalogSchema), dep.update);
departmentsRouter.delete('/:id', (0, auth_middleware_1.requireRole)('ADMIN'), dep.remove);
//# sourceMappingURL=catalogs.routes.js.map