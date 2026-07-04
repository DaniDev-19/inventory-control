import { Router } from 'express';
import { getDashboard } from '../controllers/dashboard.controller';
import { verifyToken } from '../middleware/auth.middleware';

const router = Router();

router.use(verifyToken);

router.get('/', getDashboard);

export default router;
