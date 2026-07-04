"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const env_1 = require("./config/env");
const app_1 = __importDefault(require("./app"));
const db_1 = __importDefault(require("./config/db"));
// ============================================================
// Entry point — arranca el servidor HTTP
// ============================================================
async function main() {
    try {
        // Verificar conexión a base de datos antes de abrir el puerto
        await db_1.default.$connect();
        console.log('✅ Conexión a base de datos establecida');
        const server = app_1.default.listen(env_1.env.PORT, () => {
            console.log('');
            console.log('🚀 Servidor iniciado');
            console.log(`   URL:         http://localhost:${env_1.env.PORT}`);
            console.log(`   Health:      http://localhost:${env_1.env.PORT}/health`);
            console.log(`   API Base:    http://localhost:${env_1.env.PORT}/api`);
            console.log(`   Entorno:     ${env_1.env.NODE_ENV}`);
            console.log('');
        });
        // Graceful shutdown — cierra correctamente las conexiones
        const shutdown = async (signal) => {
            console.log(`\n⚠️  Señal ${signal} recibida. Cerrando servidor...`);
            server.close(async () => {
                await db_1.default.$disconnect();
                console.log('🔌 Base de datos desconectada. Proceso terminado.');
                process.exit(0);
            });
        };
        process.on('SIGTERM', () => shutdown('SIGTERM'));
        process.on('SIGINT', () => shutdown('SIGINT'));
    }
    catch (err) {
        console.error('❌ Error al iniciar el servidor:', err);
        await db_1.default.$disconnect();
        process.exit(1);
    }
}
main();
//# sourceMappingURL=index.js.map