import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../config/db';
import { sendSuccess, sendError } from '../utils/response';
import { logAudit } from '../middleware/audit.middleware';
import { CreateUserInput, UpdateUserInput } from '../schemas/user.schema';

// ============================================================
// Users Controller
// GET    /api/users
// GET    /api/users/:id
// POST   /api/users
// PUT    /api/users/:id
// PATCH  /api/users/:id/status
// ============================================================

const USER_SELECT = {
  id: true,
  username: true,
  name: true,
  email: true,
  role: true,
  status: true,
  createdAt: true,
  updatedAt: true,
} as const;

export async function listUsers(req: Request, res: Response): Promise<void> {
  try {
    const users = await prisma.user.findMany({
      select: USER_SELECT,
      orderBy: { id: 'asc' },
    });
    sendSuccess(res, users);
  } catch (err) {
    console.error('[USERS] listUsers:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}

export async function getUser(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.id as string, 10);
  try {
    const user = await prisma.user.findUnique({ where: { id }, select: USER_SELECT });
    if (!user) { sendError(res, 'Usuario no encontrado', 404); return; }
    sendSuccess(res, user);
  } catch (err) {
    console.error('[USERS] getUser:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}

export async function createUser(req: Request, res: Response): Promise<void> {
  const { username, password, email, name, role } = req.body as CreateUserInput;
  try {
    const exists = await prisma.user.findUnique({ where: { username } });
    if (exists) { sendError(res, 'El username ya está en uso', 409); return; }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { username, passwordHash, email: email ?? null, name: name ?? null, role },
      select: USER_SELECT,
    });

    await logAudit({
      userId: req.user?.id,
      action: 'CREATE_USER',
      tableName: 'users',
      recordId: user.id,
      description: `Usuario creado: ${username} (${role})`,
      req,
    });

    sendSuccess(res, user, 'Usuario creado correctamente', 201);
  } catch (err) {
    console.error('[USERS] createUser:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}

export async function updateUser(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.id as string, 10);
  const { password, email, name, role } = req.body as UpdateUserInput;

  try {
    const exists = await prisma.user.findUnique({ where: { id } });
    if (!exists) { sendError(res, 'Usuario no encontrado', 404); return; }

    const updateData: Record<string, unknown> = {};
    if (email !== undefined) updateData.email = email;
    if (name !== undefined) updateData.name = name;
    if (role !== undefined) updateData.role = role;
    if (password) updateData.passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.update({ where: { id }, data: updateData, select: USER_SELECT });

    await logAudit({
      userId: req.user?.id,
      action: 'UPDATE_USER',
      tableName: 'users',
      recordId: id,
      description: `Usuario actualizado: ${exists.username}`,
      req,
    });

    sendSuccess(res, user, 'Usuario actualizado correctamente');
  } catch (err) {
    console.error('[USERS] updateUser:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}

export async function updateUserStatus(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.id as string, 10);
  const { status } = req.body as { status: boolean };

  // Prevenir auto-desactivación
  if (!status && req.user?.id === id) {
    sendError(res, 'No puedes desactivar tu propia cuenta', 403);
    return;
  }

  try {
    const exists = await prisma.user.findUnique({ where: { id } });
    if (!exists) { sendError(res, 'Usuario no encontrado', 404); return; }

    const user = await prisma.user.update({
      where: { id },
      data: { status },
      select: USER_SELECT,
    });

    await logAudit({
      userId: req.user?.id,
      action: status ? 'ACTIVATE_USER' : 'DEACTIVATE_USER',
      tableName: 'users',
      recordId: id,
      description: `Usuario ${status ? 'activado' : 'desactivado'}: ${exists.username}`,
      req,
    });

    sendSuccess(res, user, `Usuario ${status ? 'activado' : 'desactivado'} correctamente`);
  } catch (err) {
    console.error('[USERS] updateUserStatus:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}
