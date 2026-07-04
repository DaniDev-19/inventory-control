import { Router } from 'express';
import { listAuditLogs, exportAuditExcel } from '../controllers/audit.controller';
import { verifyToken, requireRole } from '../middleware/auth.middleware';

const router = Router();

// Solo ADMIN puede ver la bitácora de auditoría
router.use(verifyToken, requireRole('ADMIN'));

router.get('/',       listAuditLogs);
router.get('/export', exportAuditExcel);

export default router;
