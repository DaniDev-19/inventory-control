import { Request } from 'express';
import prisma from '../config/db';

// ============================================================
// Helper para registrar eventos en audit_logs
// Llamar desde controladores en acciones críticas.
// ============================================================

interface AuditOptions {
  userId?: number;
  action: string;
  tableName?: string;
  recordId?: string | number;
  description: string;
  req?: Request;
}

export async function logAudit(options: AuditOptions): Promise<void> {
  try {
    await prisma.auditLog.create({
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
  } catch (err) {
    // La auditoría nunca debe romper el flujo principal
    console.error('[AUDIT] Error registrando en audit_logs:', err);
  }
}
