import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import { env } from './config/env';

// Routes
import authRouter from './routes/auth.routes';
import usersRouter from './routes/users.routes';
import { categoriesRouter, suppliersRouter, departmentsRouter } from './routes/catalogs.routes';
import productsRouter from './routes/products.routes';
import ordersRouter from './routes/orders.routes';
import movementsRouter from './routes/movements.routes';
import auditRouter from './routes/audit.routes';
import dashboardRouter from './routes/dashboard.routes';

// ============================================================
// Aplicación Express — configuración central
// ============================================================
const app = express();

// ── Seguridad básica ─────────────────────────────────────────
app.use(helmet());

app.use(
  cors({
    origin: env.CORS_ORIGIN,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

// ── Rate limiting global ─────────────────────────────────────
// Previene abuso y ataques de fuerza bruta
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Demasiadas solicitudes. Intenta más tarde.' },
});

// Rate limit más estricto para login
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Demasiados intentos de login. Espera 15 minutos.' },
});

app.use(limiter);

// ── Logging HTTP ─────────────────────────────────────────────
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// ── Parsers ──────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── Health Check ─────────────────────────────────────────────
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'API funcionando correctamente',
    timestamp: new Date().toISOString(),
    env: env.NODE_ENV,
  });
});

// ── Rutas de la API ───────────────────────────────────────────
const API = '/api';

app.use(`${API}/auth`,        authLimiter, authRouter);
app.use(`${API}/users`,       usersRouter);
app.use(`${API}/categories`,  categoriesRouter);
app.use(`${API}/suppliers`,   suppliersRouter);
app.use(`${API}/departments`, departmentsRouter);
app.use(`${API}/products`,    productsRouter);
app.use(`${API}/orders`,      ordersRouter);
app.use(`${API}/movements`,   movementsRouter);
app.use(`${API}/audit`,       auditRouter);
app.use(`${API}/dashboard`,   dashboardRouter);

// ── 404 handler ───────────────────────────────────────────────
app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: 'Ruta no encontrada' });
});

// ── Global error handler ─────────────────────────────────────
// Captura cualquier error no manejado que llegue con next(err)
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[UNHANDLED ERROR]', err);
  res.status(500).json({
    success: false,
    message: 'Error interno del servidor',
    ...(env.NODE_ENV === 'development' && { error: err.message }),
  });
});

export default app;
