"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = login;
exports.logout = logout;
exports.me = me;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_1 = __importDefault(require("../config/db"));
const env_1 = require("../config/env");
const response_1 = require("../utils/response");
const audit_middleware_1 = require("../middleware/audit.middleware");
// ============================================================
// Auth Controller
// POST /api/auth/login
// POST /api/auth/logout
// GET  /api/auth/me
// ============================================================
async function login(req, res) {
    const { username, password } = req.body;
    try {
        const user = await db_1.default.user.findUnique({ where: { username } });
        if (!user || !user.status) {
            await (0, audit_middleware_1.logAudit)({
                action: 'LOGIN_FAILED',
                description: `Intento de login fallido para username: ${username}`,
                req,
            });
            (0, response_1.sendError)(res, 'Credenciales inválidas', 401);
            return;
        }
        const isMatch = await bcryptjs_1.default.compare(password, user.passwordHash);
        if (!isMatch) {
            await (0, audit_middleware_1.logAudit)({
                userId: user.id,
                action: 'LOGIN_FAILED',
                description: `Contraseña incorrecta para: ${username}`,
                req,
            });
            (0, response_1.sendError)(res, 'Credenciales inválidas', 401);
            return;
        }
        const token = jsonwebtoken_1.default.sign({ id: user.id, username: user.username, role: user.role }, env_1.env.JWT_SECRET, { expiresIn: env_1.env.JWT_EXPIRES_IN });
        await (0, audit_middleware_1.logAudit)({
            userId: user.id,
            action: 'LOGIN',
            tableName: 'users',
            recordId: user.id,
            description: `Login exitoso: ${user.username} (${user.role})`,
            req,
        });
        (0, response_1.sendSuccess)(res, {
            token,
            user: {
                id: user.id,
                username: user.username,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        }, 'Login exitoso');
    }
    catch (err) {
        console.error('[AUTH] login error:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
async function logout(req, res) {
    try {
        await (0, audit_middleware_1.logAudit)({
            userId: req.user?.id,
            action: 'LOGOUT',
            tableName: 'users',
            recordId: req.user?.id,
            description: `Logout: ${req.user?.username}`,
            req,
        });
        (0, response_1.sendSuccess)(res, null, 'Sesión cerrada correctamente');
    }
    catch (err) {
        console.error('[AUTH] logout error:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
async function me(req, res) {
    try {
        const user = await db_1.default.user.findUnique({
            where: { id: req.user.id },
            select: { id: true, username: true, name: true, email: true, role: true, status: true },
        });
        if (!user) {
            (0, response_1.sendError)(res, 'Usuario no encontrado', 404);
            return;
        }
        (0, response_1.sendSuccess)(res, user);
    }
    catch (err) {
        console.error('[AUTH] me error:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
//# sourceMappingURL=auth.controller.js.map