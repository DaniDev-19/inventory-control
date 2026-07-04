import { Router } from 'express';
import {
  listUsers,
  getUser,
  createUser,
  updateUser,
  updateUserStatus,
} from '../controllers/users.controller';
import { verifyToken } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createUserSchema, updateUserSchema, updateStatusSchema } from '../schemas/user.schema';

const router = Router();

// Todas las rutas de usuarios requieren autenticación y rol ADMIN
router.use(verifyToken, requireRole('ADMIN'));

router.get('/',         listUsers);
router.get('/:id',      getUser);
router.post('/',        validate(createUserSchema), createUser);
router.put('/:id',      validate(updateUserSchema), updateUser);
router.patch('/:id/status', validate(updateStatusSchema), updateUserStatus);

export default router;
