"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listUsers = listUsers;
exports.getUser = getUser;
exports.createUser = createUser;
exports.updateUser = updateUser;
exports.updateUserStatus = updateUserStatus;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const db_1 = __importDefault(require("../config/db"));
const response_1 = require("../utils/response");
const audit_middleware_1 = require("../middleware/audit.middleware");
// ============================================================
// Users Controller
// GET    /api/users
// GET    /api/users/:id
// POST   /api/users
// PUT    /api/users/:id
// PATCH  /api/users/:id/status
// ============================================================
const USER_SELECT = {
    id: true,
    username: true,
    name: true,
    email: true,
    role: true,
    status: true,
    createdAt: true,
    updatedAt: true,
};
async function listUsers(req, res) {
    try {
        const users = await db_1.default.user.findMany({
            select: USER_SELECT,
            orderBy: { id: 'asc' },
        });
        (0, response_1.sendSuccess)(res, users);
    }
    catch (err) {
        console.error('[USERS] listUsers:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
async function getUser(req, res) {
    const id = parseInt(req.params.id, 10);
    try {
        const user = await db_1.default.user.findUnique({ where: { id }, select: USER_SELECT });
        if (!user) {
            (0, response_1.sendError)(res, 'Usuario no encontrado', 404);
            return;
        }
        (0, response_1.sendSuccess)(res, user);
    }
    catch (err) {
        console.error('[USERS] getUser:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
async function createUser(req, res) {
    const { username, password, email, name, role } = req.body;
    try {
        const exists = await db_1.default.user.findUnique({ where: { username } });
        if (exists) {
            (0, response_1.sendError)(res, 'El username ya está en uso', 409);
            return;
        }
        const passwordHash = await bcryptjs_1.default.hash(password, 12);
        const user = await db_1.default.user.create({
            data: { username, passwordHash, email: email ?? null, name: name ?? null, role },
            select: USER_SELECT,
        });
        await (0, audit_middleware_1.logAudit)({
            userId: req.user?.id,
            action: 'CREATE_USER',
            tableName: 'users',
            recordId: user.id,
            description: `Usuario creado: ${username} (${role})`,
            req,
        });
        (0, response_1.sendSuccess)(res, user, 'Usuario creado correctamente', 201);
    }
    catch (err) {
        console.error('[USERS] createUser:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
async function updateUser(req, res) {
    const id = parseInt(req.params.id, 10);
    const { password, email, name, role } = req.body;
    try {
        const exists = await db_1.default.user.findUnique({ where: { id } });
        if (!exists) {
            (0, response_1.sendError)(res, 'Usuario no encontrado', 404);
            return;
        }
        const updateData = {};
        if (email !== undefined)
            updateData.email = email;
        if (name !== undefined)
            updateData.name = name;
        if (role !== undefined)
            updateData.role = role;
        if (password)
            updateData.passwordHash = await bcryptjs_1.default.hash(password, 12);
        const user = await db_1.default.user.update({ where: { id }, data: updateData, select: USER_SELECT });
        await (0, audit_middleware_1.logAudit)({
            userId: req.user?.id,
            action: 'UPDATE_USER',
            tableName: 'users',
            recordId: id,
            description: `Usuario actualizado: ${exists.username}`,
            req,
        });
        (0, response_1.sendSuccess)(res, user, 'Usuario actualizado correctamente');
    }
    catch (err) {
        console.error('[USERS] updateUser:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
async function updateUserStatus(req, res) {
    const id = parseInt(req.params.id, 10);
    const { status } = req.body;
    // Prevenir auto-desactivación
    if (!status && req.user?.id === id) {
        (0, response_1.sendError)(res, 'No puedes desactivar tu propia cuenta', 403);
        return;
    }
    try {
        const exists = await db_1.default.user.findUnique({ where: { id } });
        if (!exists) {
            (0, response_1.sendError)(res, 'Usuario no encontrado', 404);
            return;
        }
        const user = await db_1.default.user.update({
            where: { id },
            data: { status },
            select: USER_SELECT,
        });
        await (0, audit_middleware_1.logAudit)({
            userId: req.user?.id,
            action: status ? 'ACTIVATE_USER' : 'DEACTIVATE_USER',
            tableName: 'users',
            recordId: id,
            description: `Usuario ${status ? 'activado' : 'desactivado'}: ${exists.username}`,
            req,
        });
        (0, response_1.sendSuccess)(res, user, `Usuario ${status ? 'activado' : 'desactivado'} correctamente`);
    }
    catch (err) {
        console.error('[USERS] updateUserStatus:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
//# sourceMappingURL=users.controller.js.map