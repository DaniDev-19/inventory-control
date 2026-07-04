import { Request, Response } from 'express';
import prisma from '../config/db';
import { sendSuccess, sendError, sendPaginated } from '../utils/response';
import { getPaginationParams, buildPaginationMeta } from '../utils/pagination';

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
} as const;

export async function listAuditLogs(req: Request, res: Response): Promise<void> {
  const { page, limit, skip } = getPaginationParams(
    req.query.page as string,
    req.query.limit as string
  );
  const { action, userId, tableName, from, to } = req.query;

  const where: Record<string, unknown> = {};
  if (action)    where.action    = String(action).toUpperCase();
  if (userId)    where.userId    = parseInt(String(userId), 10);
  if (tableName) where.tableName = String(tableName);
  if (from || to) {
    where.createdAt = {
      ...(from ? { gte: new Date(String(from)) } : {}),
      ...(to   ? { lte: new Date(String(to))   } : {}),
    };
  }

  try {
    const [total, logs] = await prisma.$transaction([
      prisma.auditLog.count({ where }),
      prisma.auditLog.findMany({
        where,
        select: AUDIT_SELECT,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
    ]);

    sendPaginated(res, logs, buildPaginationMeta(total, page, limit));
  } catch (err) {
    console.error('[AUDIT] listAuditLogs:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}

export async function exportAuditExcel(req: Request, res: Response): Promise<void> {
  const { action, userId, tableName, from, to } = req.query;

  const where: Record<string, unknown> = {};
  if (action)    where.action    = String(action).toUpperCase();
  if (userId)    where.userId    = parseInt(String(userId), 10);
  if (tableName) where.tableName = String(tableName);
  if (from || to) {
    where.createdAt = {
      ...(from ? { gte: new Date(String(from)) } : {}),
      ...(to   ? { lte: new Date(String(to))   } : {}),
    };
  }

  try {
    const logs = await prisma.auditLog.findMany({
      where,
      select: AUDIT_SELECT,
      orderBy: { createdAt: 'desc' },
      take: 10000,
    });

    const { generateAuditExcel } = await import('../reports/audit.report');
    const buffer = await generateAuditExcel(logs);

    const filename = `auditoria-${new Date().toISOString().split('T')[0]}.xlsx`;
    res.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${filename}"`,
    });
    res.end(buffer);
  } catch (err) {
    console.error('[AUDIT] exportAuditExcel:', err);
    sendError(res, 'Error generando Excel', 500);
  }
}
