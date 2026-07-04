import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/db';
import { env } from '../config/env';
import { sendSuccess, sendError } from '../utils/response';
import { logAudit } from '../middleware/audit.middleware';
import { LoginInput } from '../schemas/auth.schema';

// ============================================================
// Auth Controller
// POST /api/auth/login
// POST /api/auth/logout
// GET  /api/auth/me
// ============================================================

export async function login(req: Request, res: Response): Promise<void> {
  const { username, password } = req.body as LoginInput;

  try {
    const user = await prisma.user.findUnique({ where: { username } });

    if (!user || !user.status) {
      await logAudit({
        action: 'LOGIN_FAILED',
        description: `Intento de login fallido para username: ${username}`,
        req,
      });
      sendError(res, 'Credenciales inválidas', 401);
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      await logAudit({
        userId: user.id,
        action: 'LOGIN_FAILED',
        description: `Contraseña incorrecta para: ${username}`,
        req,
      });
      sendError(res, 'Credenciales inválidas', 401);
      return;
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN } as jwt.SignOptions
    );

    await logAudit({
      userId: user.id,
      action: 'LOGIN',
      tableName: 'users',
      recordId: user.id,
      description: `Login exitoso: ${user.username} (${user.role})`,
      req,
    });

    sendSuccess(res, {
      token,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    }, 'Login exitoso');
  } catch (err) {
    console.error('[AUTH] login error:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}

export async function logout(req: Request, res: Response): Promise<void> {
  try {
    await logAudit({
      userId: req.user?.id,
      action: 'LOGOUT',
      tableName: 'users',
      recordId: req.user?.id,
      description: `Logout: ${req.user?.username}`,
      req,
    });
    sendSuccess(res, null, 'Sesión cerrada correctamente');
  } catch (err) {
    console.error('[AUTH] logout error:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}

export async function me(req: Request, res: Response): Promise<void> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: { id: true, username: true, name: true, email: true, role: true, status: true },
    });

    if (!user) {
      sendError(res, 'Usuario no encontrado', 404);
      return;
    }

    sendSuccess(res, user);
  } catch (err) {
    console.error('[AUTH] me error:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}
