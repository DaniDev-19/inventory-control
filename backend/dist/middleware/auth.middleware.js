"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyToken = verifyToken;
exports.requireRole = requireRole;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
const response_1 = require("../utils/response");
// ============================================================
// Middleware de autenticación JWT y control de roles
// ============================================================
/** Verifica el JWT y adjunta req.user */
function verifyToken(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
        (0, response_1.sendError)(res, 'Token de autenticación requerido', 401);
        return;
    }
    const token = authHeader.slice(7);
    try {
        const payload = jsonwebtoken_1.default.verify(token, env_1.env.JWT_SECRET);
        req.user = payload;
        next();
    }
    catch {
        (0, response_1.sendError)(res, 'Token inválido o expirado', 401);
    }
}
/**
 * Verifica que el usuario autenticado tenga uno de los roles requeridos.
 * Siempre debe usarse después de verifyToken.
 * Uso: requireRole('ADMIN') o requireRole('ADMIN', 'SUPERVISOR')
 */
function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user) {
            (0, response_1.sendError)(res, 'No autenticado', 401);
            return;
        }
        if (!roles.includes(req.user.role)) {
            (0, response_1.sendError)(res, `Acceso denegado. Se requiere rol: ${roles.join(' o ')}`, 403);
            return;
        }
        next();
    };
}
//# sourceMappingURL=auth.middleware.js.map