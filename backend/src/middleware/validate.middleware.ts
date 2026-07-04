import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { sendError } from '../utils/response';

// ============================================================
// Middleware de validación con Zod
// Uso: router.post('/', validate(mySchema), controller)
// ============================================================

export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors = result.error instanceof ZodError
        ? result.error.issues.map((e: any) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        : [];

      sendError(res, 'Datos de entrada inválidos', 400, errors);
      return;
    }

    // Reemplaza req.body con los datos parseados y tipados por Zod
    req.body = result.data;
    next();
  };
}
