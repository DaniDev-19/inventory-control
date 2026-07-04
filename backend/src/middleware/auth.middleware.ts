import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { sendError } from '../utils/response';
import { JwtPayload } from '../types/express';

// ============================================================
// Middleware de autenticación JWT y control de roles
// ============================================================

/** Verifica el JWT y adjunta req.user */
export function verifyToken(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    sendError(res, 'Token de autenticación requerido', 401);
    return;
  }

  const token = authHeader.slice(7);

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    req.user = payload;
    next();
  } catch {
    sendError(res, 'Token inválido o expirado', 401);
  }
}

/**
 * Verifica que el usuario autenticado tenga uno de los roles requeridos.
 * Siempre debe usarse después de verifyToken.
 * Uso: requireRole('ADMIN') o requireRole('ADMIN', 'SUPERVISOR')
 */
export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendError(res, 'No autenticado', 401);
      return;
    }

    if (!roles.includes(req.user.role)) {
      sendError(
        res,
        `Acceso denegado. Se requiere rol: ${roles.join(' o ')}`,
        403
      );
      return;
    }

    next();
  };
}
