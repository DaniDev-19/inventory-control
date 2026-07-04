import 'dotenv/config';
import { env } from './config/env';
import app from './app';
import prisma from './config/db';

// ============================================================
// Entry point — arranca el servidor HTTP
// ============================================================

async function main(): Promise<void> {
  try {
    // Verificar conexión a base de datos antes de abrir el puerto
    await prisma.$connect();
    console.log('✅ Conexión a base de datos establecida');

    const server = app.listen(env.PORT, () => {
      console.log('');
      console.log('🚀 Servidor iniciado');
      console.log(`   URL:         http://localhost:${env.PORT}`);
      console.log(`   Health:      http://localhost:${env.PORT}/health`);
      console.log(`   API Base:    http://localhost:${env.PORT}/api`);
      console.log(`   Entorno:     ${env.NODE_ENV}`);
      console.log('');
    });

    // Graceful shutdown — cierra correctamente las conexiones
    const shutdown = async (signal: string): Promise<void> => {
      console.log(`\n⚠️  Señal ${signal} recibida. Cerrando servidor...`);
      server.close(async () => {
        await prisma.$disconnect();
        console.log('🔌 Base de datos desconectada. Proceso terminado.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT',  () => shutdown('SIGINT'));
  } catch (err) {
    console.error('❌ Error al iniciar el servidor:', err);
    await prisma.$disconnect();
    process.exit(1);
  }
}

main();
