import { Request, Response, NextFunction } from 'express';
/** Verifica el JWT y adjunta req.user */
export declare function verifyToken(req: Request, res: Response, next: NextFunction): void;
/**
 * Verifica que el usuario autenticado tenga uno de los roles requeridos.
 * Siempre debe usarse después de verifyToken.
 * Uso: requireRole('ADMIN') o requireRole('ADMIN', 'SUPERVISOR')
 */
export declare function requireRole(...roles: string[]): (req: Request, res: Response, next: NextFunction) => void;
//# sourceMappingURL=auth.middleware.d.ts.map