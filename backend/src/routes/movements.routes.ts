import { Router } from 'express';
import {
  listMovements,
  getProductKardex,
  adjustStock,
  exportMovementsExcel,
} from '../controllers/movements.controller';
import { verifyToken, requireRole } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { adjustStockSchema } from '../schemas/order.schema';

const router = Router();

router.use(verifyToken);

// Lectura (USER + ADMIN)
router.get('/',                      listMovements);
router.get('/export',                exportMovementsExcel);
router.get('/product/:productId',    getProductKardex);

// Ajuste manual (solo ADMIN)
router.post('/adjust', requireRole('ADMIN'), validate(adjustStockSchema), adjustStock);

export default router;
