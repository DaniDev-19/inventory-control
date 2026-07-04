import { Router } from 'express';
import { login, logout, me } from '../controllers/auth.controller';
import { verifyToken } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { loginSchema } from '../schemas/auth.schema';

const router = Router();

// POST /api/auth/login
router.post('/login', validate(loginSchema), login);

// POST /api/auth/logout  — requiere JWT válido
router.post('/logout', verifyToken, logout);

// GET  /api/auth/me      — datos del usuario autenticado
router.get('/me', verifyToken, me);

export default router;
