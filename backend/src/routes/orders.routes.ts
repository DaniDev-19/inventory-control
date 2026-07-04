import { Router } from 'express';
import {
  listOrders,
  getOrder,
  createOrder,
  completeOrder,
  cancelOrder,
  exportOrderPdf,
} from '../controllers/orders.controller';
import { verifyToken, requireRole } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createOrderSchema } from '../schemas/order.schema';

const router = Router();

// Todas las rutas requieren autenticación
router.use(verifyToken);

// Lectura (USER + ADMIN)
router.get('/',         listOrders);
router.get('/:id',      getOrder);
router.get('/:id/pdf',  exportOrderPdf);

// Crear orden (USER + ADMIN pueden crear)
router.post('/', validate(createOrderSchema), createOrder);

// Acciones de estado (solo ADMIN)
router.patch('/:id/complete', requireRole('ADMIN'), completeOrder);
router.patch('/:id/cancel',   requireRole('ADMIN'), cancelOrder);

export default router;
