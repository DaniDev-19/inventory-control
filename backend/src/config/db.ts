import { PrismaClient } from '@prisma/client';

// ============================================================
// Singleton del cliente Prisma
// Reutiliza la misma instancia en toda la aplicación.
// En desarrollo evita crear múltiples conexiones con hot reload.
// ============================================================

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

const prisma: PrismaClient =
  global.__prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === 'development'
        ? ['query', 'warn', 'error']
        : ['warn', 'error'],
  });

if (process.env.NODE_ENV !== 'production') {
  global.__prisma = prisma;
}

export default prisma;
