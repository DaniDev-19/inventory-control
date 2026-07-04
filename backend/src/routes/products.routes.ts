import { Router } from 'express';
import {
  listProducts,
  getLowStock,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  addImage,
  deleteImage,
  setPrimaryImage,
} from '../controllers/products.controller';
import { verifyToken, requireRole } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createProductSchema, updateProductSchema, addImageSchema } from '../schemas/product.schema';

const router = Router();

// Todas las rutas requieren autenticación
router.use(verifyToken);

// Rutas de solo lectura (USER + ADMIN)
router.get('/',           listProducts);
router.get('/low-stock',  getLowStock);   // ← antes de /:id para no colisionar
router.get('/:id',        getProduct);

// Mutaciones de producto (solo ADMIN)
router.post('/',        requireRole('ADMIN'), validate(createProductSchema), createProduct);
router.put('/:id',      requireRole('ADMIN'), validate(updateProductSchema), updateProduct);
router.delete('/:id',   requireRole('ADMIN'), deleteProduct);

// Gestión de imágenes (solo ADMIN)
router.post('/:id/images',                    requireRole('ADMIN'), validate(addImageSchema), addImage);
router.delete('/:id/images/:imgId',           requireRole('ADMIN'), deleteImage);
router.patch('/:id/images/:imgId/primary',    requireRole('ADMIN'), setPrimaryImage);

export default router;
