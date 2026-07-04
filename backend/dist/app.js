"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const env_1 = require("./config/env");
// Routes
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const users_routes_1 = __importDefault(require("./routes/users.routes"));
const catalogs_routes_1 = require("./routes/catalogs.routes");
const products_routes_1 = __importDefault(require("./routes/products.routes"));
const orders_routes_1 = __importDefault(require("./routes/orders.routes"));
const movements_routes_1 = __importDefault(require("./routes/movements.routes"));
const audit_routes_1 = __importDefault(require("./routes/audit.routes"));
const dashboard_routes_1 = __importDefault(require("./routes/dashboard.routes"));
// ============================================================
// Aplicación Express — configuración central
// ============================================================
const app = (0, express_1.default)();
// ── Seguridad básica ─────────────────────────────────────────
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: env_1.env.CORS_ORIGIN,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
}));
// ── Rate limiting global ─────────────────────────────────────
// Previene abuso y ataques de fuerza bruta
const limiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Demasiadas solicitudes. Intenta más tarde.' },
});
// Rate limit más estricto para login
const authLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Demasiados intentos de login. Espera 15 minutos.' },
});
app.use(limiter);
// ── Logging HTTP ─────────────────────────────────────────────
app.use((0, morgan_1.default)(env_1.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
// ── Parsers ──────────────────────────────────────────────────
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
// ── Health Check ─────────────────────────────────────────────
app.get('/health', (_req, res) => {
    res.json({
        success: true,
        message: 'API funcionando correctamente',
        timestamp: new Date().toISOString(),
        env: env_1.env.NODE_ENV,
    });
});
// ── Rutas de la API ───────────────────────────────────────────
const API = '/api';
app.use(`${API}/auth`, authLimiter, auth_routes_1.default);
app.use(`${API}/users`, users_routes_1.default);
app.use(`${API}/categories`, catalogs_routes_1.categoriesRouter);
app.use(`${API}/suppliers`, catalogs_routes_1.suppliersRouter);
app.use(`${API}/departments`, catalogs_routes_1.departmentsRouter);
app.use(`${API}/products`, products_routes_1.default);
app.use(`${API}/orders`, orders_routes_1.default);
app.use(`${API}/movements`, movements_routes_1.default);
app.use(`${API}/audit`, audit_routes_1.default);
app.use(`${API}/dashboard`, dashboard_routes_1.default);
// ── 404 handler ───────────────────────────────────────────────
app.use((_req, res) => {
    res.status(404).json({ success: false, message: 'Ruta no encontrada' });
});
// ── Global error handler ─────────────────────────────────────
// Captura cualquier error no manejado que llegue con next(err)
app.use((err, _req, res, _next) => {
    console.error('[UNHANDLED ERROR]', err);
    res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        ...(env_1.env.NODE_ENV === 'development' && { error: err.message }),
    });
});
exports.default = app;
//# sourceMappingURL=app.js.map