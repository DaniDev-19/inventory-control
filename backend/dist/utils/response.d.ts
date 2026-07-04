import { Response } from 'express';
interface PaginationMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}
/** 200 / 201 */
export declare function sendSuccess<T>(res: Response, data: T, message?: string, statusCode?: number): Response;
/** 200 con paginación */
export declare function sendPaginated<T>(res: Response, data: T[], meta: PaginationMeta, message?: string): Response;
/** 400 / 401 / 403 / 404 / 409 / 500 */
export declare function sendError(res: Response, message: string, statusCode?: number, details?: unknown): Response;
export {};
//# sourceMappingURL=response.d.ts.map