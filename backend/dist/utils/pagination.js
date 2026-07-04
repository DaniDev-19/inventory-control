"use strict";
// ============================================================
// Utilidad de paginación
// ============================================================
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPaginationParams = getPaginationParams;
exports.buildPaginationMeta = buildPaginationMeta;
/** Parsea y normaliza los query params de paginación */
function getPaginationParams(rawPage, rawLimit) {
    const page = Math.max(1, parseInt(rawPage ?? '1', 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(rawLimit ?? '20', 10) || 20));
    return { page, limit, skip: (page - 1) * limit };
}
/** Construye el objeto meta de paginación para la respuesta */
function buildPaginationMeta(total, page, limit) {
    return {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
    };
}
//# sourceMappingURL=pagination.js.map