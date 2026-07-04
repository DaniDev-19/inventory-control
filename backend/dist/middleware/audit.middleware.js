"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logAudit = logAudit;
const db_1 = __importDefault(require("../config/db"));
async function logAudit(options) {
    try {
        await db_1.default.auditLog.create({
            data: {
                userId: options.userId ?? null,
                action: options.action,
                tableName: options.tableName ?? null,
                recordId: options.recordId != null ? String(options.recordId) : null,
                description: options.description,
                ipAddress: options.req
                    ? (options.req.ip ?? options.req.socket.remoteAddress ?? null)
                    : null,
            },
        });
    }
    catch (err) {
        // La auditoría nunca debe romper el flujo principal
        console.error('[AUDIT] Error registrando en audit_logs:', err);
    }
}
//# sourceMappingURL=audit.middleware.js.map