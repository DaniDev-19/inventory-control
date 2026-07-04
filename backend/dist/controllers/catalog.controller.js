"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeCatalogController = makeCatalogController;
const db_1 = __importDefault(require("../config/db"));
const response_1 = require("../utils/response");
const audit_middleware_1 = require("../middleware/audit.middleware");
function makeCatalogController(model, tableName, label) {
    const delegate = () => db_1.default[model];
    return {
        async list(req, res) {
            try {
                const items = await delegate().findMany({ orderBy: { name: 'asc' } });
                (0, response_1.sendSuccess)(res, items);
            }
            catch (err) {
                console.error(`[${tableName.toUpperCase()}] list:`, err);
                (0, response_1.sendError)(res, 'Error interno del servidor', 500);
            }
        },
        async getOne(req, res) {
            const id = parseInt(req.params.id, 10);
            try {
                const item = await delegate().findUnique({ where: { id } });
                if (!item) {
                    (0, response_1.sendError)(res, `${label} no encontrado`, 404);
                    return;
                }
                (0, response_1.sendSuccess)(res, item);
            }
            catch (err) {
                console.error(`[${tableName.toUpperCase()}] getOne:`, err);
                (0, response_1.sendError)(res, 'Error interno del servidor', 500);
            }
        },
        async create(req, res) {
            const data = req.body;
            try {
                const item = await delegate().create({ data });
                await (0, audit_middleware_1.logAudit)({
                    userId: req.user?.id,
                    action: `CREATE_${tableName.toUpperCase()}`,
                    tableName,
                    recordId: item.id,
                    description: `${label} creado: ${item.name}`,
                    req,
                });
                (0, response_1.sendSuccess)(res, item, `${label} creado correctamente`, 201);
            }
            catch (err) {
                console.error(`[${tableName.toUpperCase()}] create:`, err);
                (0, response_1.sendError)(res, 'Error interno del servidor', 500);
            }
        },
        async update(req, res) {
            const id = parseInt(req.params.id, 10);
            const data = req.body;
            try {
                const exists = await delegate().findUnique({ where: { id } });
                if (!exists) {
                    (0, response_1.sendError)(res, `${label} no encontrado`, 404);
                    return;
                }
                const item = await delegate().update({ where: { id }, data });
                await (0, audit_middleware_1.logAudit)({
                    userId: req.user?.id,
                    action: `UPDATE_${tableName.toUpperCase()}`,
                    tableName,
                    recordId: id,
                    description: `${label} actualizado: ${item.name}`,
                    req,
                });
                (0, response_1.sendSuccess)(res, item, `${label} actualizado correctamente`);
            }
            catch (err) {
                console.error(`[${tableName.toUpperCase()}] update:`, err);
                (0, response_1.sendError)(res, 'Error interno del servidor', 500);
            }
        },
        async remove(req, res) {
            const id = parseInt(req.params.id, 10);
            try {
                const exists = await delegate().findUnique({ where: { id } });
                if (!exists) {
                    (0, response_1.sendError)(res, `${label} no encontrado`, 404);
                    return;
                }
                await delegate().delete({ where: { id } });
                await (0, audit_middleware_1.logAudit)({
                    userId: req.user?.id,
                    action: `DELETE_${tableName.toUpperCase()}`,
                    tableName,
                    recordId: id,
                    description: `${label} eliminado: ${exists.name}`,
                    req,
                });
                (0, response_1.sendSuccess)(res, null, `${label} eliminado correctamente`);
            }
            catch (err) {
                if (err?.code === 'P2003') {
                    (0, response_1.sendError)(res, `No se puede eliminar: ${label} está en uso`, 409);
                    return;
                }
                console.error(`[${tableName.toUpperCase()}] remove:`, err);
                (0, response_1.sendError)(res, 'Error interno del servidor', 500);
            }
        },
    };
}
//# sourceMappingURL=catalog.controller.js.map