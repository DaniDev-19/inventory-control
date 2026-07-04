import { Response } from 'express';

// ============================================================
// Helpers de respuesta HTTP estandarizada
// Todos los endpoints usan estas funciones para uniformidad.
// ============================================================

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** 200 / 201 */
export function sendSuccess<T>(
  res: Response,
  data: T,
  message = 'OK',
  statusCode = 200
): Response {
  return res.status(statusCode).json({ success: true, message, data });
}

/** 200 con paginación */
export function sendPaginated<T>(
  res: Response,
  data: T[],
  meta: PaginationMeta,
  message = 'OK'
): Response {
  return res.status(200).json({ success: true, message, data, meta });
}

/** 400 / 401 / 403 / 404 / 409 / 500 */
export function sendError(
  res: Response,
  message: string,
  statusCode = 500,
  details?: unknown
): Response {
  return res
    .status(statusCode)
    .json({ success: false, message, ...(details ? { details } : {}) });
}
