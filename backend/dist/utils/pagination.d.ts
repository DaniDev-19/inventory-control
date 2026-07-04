export interface PaginationParams {
    page: number;
    limit: number;
    skip: number;
}
export interface PaginationMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}
/** Parsea y normaliza los query params de paginación */
export declare function getPaginationParams(rawPage?: string, rawLimit?: string): PaginationParams;
/** Construye el objeto meta de paginación para la respuesta */
export declare function buildPaginationMeta(total: number, page: number, limit: number): PaginationMeta;
//# sourceMappingURL=pagination.d.ts.map