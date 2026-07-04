import { Request, Response } from 'express';
import prisma from '../config/db';
import { sendSuccess, sendError } from '../utils/response';
import { logAudit } from '../middleware/audit.middleware';
import { CreateCatalogInput, UpdateCatalogInput } from '../schemas/catalog.schema';

// ============================================================
// Factory genérica para controladores de catálogos simples.
// Se reutiliza para: categories, suppliers, departments.
// ============================================================

type CatalogDelegate = 'category' | 'supplier' | 'department';

export function makeCatalogController(
  model: CatalogDelegate,
  tableName: string,
  label: string
) {
  const delegate = () => (prisma[model] as any);

  return {
    async list(req: Request, res: Response): Promise<void> {
      try {
        const items = await delegate().findMany({ orderBy: { name: 'asc' } });
        sendSuccess(res, items);
      } catch (err) {
        console.error(`[${tableName.toUpperCase()}] list:`, err);
        sendError(res, 'Error interno del servidor', 500);
      }
    },

    async getOne(req: Request, res: Response): Promise<void> {
      const id = parseInt(req.params.id as string, 10);
      try {
        const item = await delegate().findUnique({ where: { id } });
        if (!item) { sendError(res, `${label} no encontrado`, 404); return; }
        sendSuccess(res, item);
      } catch (err) {
        console.error(`[${tableName.toUpperCase()}] getOne:`, err);
        sendError(res, 'Error interno del servidor', 500);
      }
    },

    async create(req: Request, res: Response): Promise<void> {
      const data = req.body as CreateCatalogInput;
      try {
        const item = await delegate().create({ data });
        await logAudit({
          userId: req.user?.id,
          action: `CREATE_${tableName.toUpperCase()}`,
          tableName,
          recordId: item.id,
          description: `${label} creado: ${item.name}`,
          req,
        });
        sendSuccess(res, item, `${label} creado correctamente`, 201);
      } catch (err) {
        console.error(`[${tableName.toUpperCase()}] create:`, err);
        sendError(res, 'Error interno del servidor', 500);
      }
    },

    async update(req: Request, res: Response): Promise<void> {
      const id = parseInt(req.params.id as string, 10);
      const data = req.body as UpdateCatalogInput;
      try {
        const exists = await delegate().findUnique({ where: { id } });
        if (!exists) { sendError(res, `${label} no encontrado`, 404); return; }
        const item = await delegate().update({ where: { id }, data });
        await logAudit({
          userId: req.user?.id,
          action: `UPDATE_${tableName.toUpperCase()}`,
          tableName,
          recordId: id,
          description: `${label} actualizado: ${item.name}`,
          req,
        });
        sendSuccess(res, item, `${label} actualizado correctamente`);
      } catch (err) {
        console.error(`[${tableName.toUpperCase()}] update:`, err);
        sendError(res, 'Error interno del servidor', 500);
      }
    },

    async remove(req: Request, res: Response): Promise<void> {
      const id = parseInt(req.params.id as string, 10);
      try {
        const exists = await delegate().findUnique({ where: { id } });
        if (!exists) { sendError(res, `${label} no encontrado`, 404); return; }
        await delegate().delete({ where: { id } });
        await logAudit({
          userId: req.user?.id,
          action: `DELETE_${tableName.toUpperCase()}`,
          tableName,
          recordId: id,
          description: `${label} eliminado: ${exists.name}`,
          req,
        });
        sendSuccess(res, null, `${label} eliminado correctamente`);
      } catch (err: any) {
        if (err?.code === 'P2003') {
          sendError(res, `No se puede eliminar: ${label} está en uso`, 409);
          return;
        }
        console.error(`[${tableName.toUpperCase()}] remove:`, err);
        sendError(res, 'Error interno del servidor', 500);
      }
    },
  };
}
