"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listAuditLogs = listAuditLogs;
exports.exportAuditExcel = exportAuditExcel;
const db_1 = __importDefault(require("../config/db"));
const response_1 = require("../utils/response");
const pagination_1 = require("../utils/pagination");
// ============================================================
// Audit Controller (solo ADMIN)
// GET /api/audit         — Listar logs
// GET /api/audit/export  — Exportar a Excel
// ============================================================
const AUDIT_SELECT = {
    id: true,
    action: true,
    tableName: true,
    recordId: true,
    description: true,
    ipAddress: true,
    createdAt: true,
    user: { select: { id: true, name: true, username: true } },
};
async function listAuditLogs(req, res) {
    const { page, limit, skip } = (0, pagination_1.getPaginationParams)(req.query.page, req.query.limit);
    const { action, userId, tableName, from, to } = req.query;
    const where = {};
    if (action)
        where.action = String(action).toUpperCase();
    if (userId)
        where.userId = parseInt(String(userId), 10);
    if (tableName)
        where.tableName = String(tableName);
    if (from || to) {
        where.createdAt = {
            ...(from ? { gte: new Date(String(from)) } : {}),
            ...(to ? { lte: new Date(String(to)) } : {}),
        };
    }
    try {
        const [total, logs] = await db_1.default.$transaction([
            db_1.default.auditLog.count({ where }),
            db_1.default.auditLog.findMany({
                where,
                select: AUDIT_SELECT,
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
        ]);
        (0, response_1.sendPaginated)(res, logs, (0, pagination_1.buildPaginationMeta)(total, page, limit));
    }
    catch (err) {
        console.error('[AUDIT] listAuditLogs:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
async function exportAuditExcel(req, res) {
    const { action, userId, tableName, from, to } = req.query;
    const where = {};
    if (action)
        where.action = String(action).toUpperCase();
    if (userId)
        where.userId = parseInt(String(userId), 10);
    if (tableName)
        where.tableName = String(tableName);
    if (from || to) {
        where.createdAt = {
            ...(from ? { gte: new Date(String(from)) } : {}),
            ...(to ? { lte: new Date(String(to)) } : {}),
        };
    }
    try {
        const logs = await db_1.default.auditLog.findMany({
            where,
            select: AUDIT_SELECT,
            orderBy: { createdAt: 'desc' },
            take: 10000,
        });
        const { generateAuditExcel } = await Promise.resolve().then(() => __importStar(require('../reports/audit.report')));
        const buffer = await generateAuditExcel(logs);
        const filename = `auditoria-${new Date().toISOString().split('T')[0]}.xlsx`;
        res.set({
            'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition': `attachment; filename="${filename}"`,
        });
        res.end(buffer);
    }
    catch (err) {
        console.error('[AUDIT] exportAuditExcel:', err);
        (0, response_1.sendError)(res, 'Error generando Excel', 500);
    }
}
//# sourceMappingURL=audit.controller.js.map