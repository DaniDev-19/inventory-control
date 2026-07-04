// ============================================================
// Extensión de tipos de Express
// Agrega req.user para el payload del JWT decodificado.
// ============================================================

export interface JwtPayload {
  id: number;
  username: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}
