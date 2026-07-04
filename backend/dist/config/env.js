"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
require("dotenv/config");
// ============================================================
// Variables de entorno tipadas y validadas al arranque
// El proceso termina si falta alguna variable requerida.
// ============================================================
function requireEnv(key) {
    const value = process.env[key];
    if (!value) {
        console.error(`[ENV] Missing required environment variable: ${key}`);
        process.exit(1);
    }
    return value;
}
exports.env = {
    NODE_ENV: process.env.NODE_ENV ?? 'development',
    PORT: parseInt(process.env.PORT ?? '3000', 10),
    DATABASE_URL: requireEnv('DATABASE_URL'),
    JWT_SECRET: requireEnv('JWT_SECRET'),
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN ?? '8h',
    CORS_ORIGIN: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
};
//# sourceMappingURL=env.js.map