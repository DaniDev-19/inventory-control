import { Router } from 'express';
import { makeCatalogController } from '../controllers/catalog.controller';
import { verifyToken, requireRole } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createCatalogSchema, updateCatalogSchema } from '../schemas/catalog.schema';

// ── Categories ──────────────────────────────────────────────
const categoriesRouter = Router();
const cat = makeCatalogController('category', 'categories', 'Categoría');

categoriesRouter.use(verifyToken);
categoriesRouter.get('/',    cat.list);
categoriesRouter.get('/:id', cat.getOne);
categoriesRouter.post('/',   requireRole('ADMIN'), validate(createCatalogSchema), cat.create);
categoriesRouter.put('/:id', requireRole('ADMIN'), validate(updateCatalogSchema), cat.update);
categoriesRouter.delete('/:id', requireRole('ADMIN'), cat.remove);

// ── Suppliers ───────────────────────────────────────────────
const suppliersRouter = Router();
const sup = makeCatalogController('supplier', 'suppliers', 'Proveedor');

suppliersRouter.use(verifyToken);
suppliersRouter.get('/',    sup.list);
suppliersRouter.get('/:id', sup.getOne);
suppliersRouter.post('/',   requireRole('ADMIN'), validate(createCatalogSchema), sup.create);
suppliersRouter.put('/:id', requireRole('ADMIN'), validate(updateCatalogSchema), sup.update);
suppliersRouter.delete('/:id', requireRole('ADMIN'), sup.remove);

// ── Departments ─────────────────────────────────────────────
const departmentsRouter = Router();
const dep = makeCatalogController('department', 'departments', 'Departamento');

departmentsRouter.use(verifyToken);
departmentsRouter.get('/',    dep.list);
departmentsRouter.get('/:id', dep.getOne);
departmentsRouter.post('/',   requireRole('ADMIN'), validate(createCatalogSchema), dep.create);
departmentsRouter.put('/:id', requireRole('ADMIN'), validate(updateCatalogSchema), dep.update);
departmentsRouter.delete('/:id', requireRole('ADMIN'), dep.remove);

export { categoriesRouter, suppliersRouter, departmentsRouter };
