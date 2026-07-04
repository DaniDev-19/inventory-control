# 📦 Inventory Control — Backend API

REST API del sistema de control de inventario, órdenes y despachos internos.  
Stack: **Node.js + Express v5 + TypeScript + Prisma ORM + PostgreSQL**

---

## 🗂️ Estructura del Proyecto

```
backend/
├── prisma/
│   ├── schema.prisma          # Modelos Prisma (10 tablas)
│   └── migrations/            # Historial de migraciones
├── src/
│   ├── config/
│   │   ├── db.ts              # Singleton del cliente Prisma
│   │   └── env.ts             # Variables de entorno tipadas y validadas
│   │
│   ├── middleware/
│   │   ├── auth.middleware.ts  # Verificación JWT + control de roles
│   │   ├── validate.middleware.ts # Validación de body con schemas Zod
│   │   └── audit.middleware.ts    # Helper para registrar en audit_logs
│   │
│   ├── schemas/               # Schemas Zod para validación de requests
│   │   ├── auth.schema.ts
│   │   ├── user.schema.ts
│   │   ├── product.schema.ts
│   │   ├── order.schema.ts
│   │   ├── movement.schema.ts
│   │   └── catalog.schema.ts  # categories, suppliers, departments
│   │
│   ├── controllers/           # Lógica de cada endpoint
│   │   ├── auth.controller.ts
│   │   ├── users.controller.ts
│   │   ├── categories.controller.ts
│   │   ├── suppliers.controller.ts
│   │   ├── departments.controller.ts
│   │   ├── products.controller.ts
│   │   ├── orders.controller.ts
│   │   ├── movements.controller.ts
│   │   ├── audit.controller.ts
│   │   └── dashboard.controller.ts
│   │
│   ├── routes/                # Definición de rutas Express
│   │   ├── auth.routes.ts
│   │   ├── users.routes.ts
│   │   ├── categories.routes.ts
│   │   ├── suppliers.routes.ts
│   │   ├── departments.routes.ts
│   │   ├── products.routes.ts
│   │   ├── orders.routes.ts
│   │   ├── movements.routes.ts
│   │   ├── audit.routes.ts
│   │   └── dashboard.routes.ts
│   │
│   ├── services/              # Lógica de negocio reutilizable
│   │   ├── inventory.service.ts  # Movimientos de stock (core del Kardex)
│   │   └── pdf.service.ts        # Generación de PDFs con pdfkit
│   │
│   ├── reports/               # Generadores de reportes Excel/PDF
│   │   ├── movements.report.ts
│   │   └── audit.report.ts
│   │
│   ├── utils/
│   │   ├── response.ts        # Helper de respuestas HTTP estándar
│   │   ├── pagination.ts      # Utilidad para paginación
│   │   └── order-number.ts    # Generador de código correlativo de órdenes
│   │
│   ├── types/
│   │   └── express.d.ts       # Extensión de tipos: req.user
│   │
│   ├── app.ts                 # Configuración de Express (middlewares, rutas)
│   └── index.ts               # Punto de entrada — inicia el servidor HTTP
│
├── .env                       # Variables de entorno (no subir a git)
├── .env.example               # Plantilla de variables de entorno
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🗃️ Base de Datos

### Tablas (PostgreSQL vía Prisma)

| # | Tabla | Descripción |
|---|---|---|
| 1 | `users` | Usuarios del sistema, roles (ADMIN / USER), estado activo/inactivo |
| 2 | `categories` | Categorías de productos |
| 3 | `suppliers` | Proveedores de productos |
| 4 | `departments` | Departamentos o sedes receptoras de despachos |
| 5 | `products` | Catálogo de productos con stock, precios, categoría, proveedor |
| 6 | `product_images` | Galería de imágenes por producto (una es `is_primary`) |
| 7 | `orders` | Órdenes de ENTRADA (compra) o SALIDA (despacho interno) |
| 8 | `order_items` | Detalle de artículos por orden |
| 9 | `inventory_movements` | **Kardex** — registro histórico inmutable de todos los movimientos de stock |
| 10 | `audit_logs` | Bitácora de seguridad y eventos críticos del sistema |

---

## 🔌 Endpoints de la API

Base URL: `http://localhost:3000/api`

### 🔐 Auth
| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| POST | `/auth/login` | ❌ | Login → devuelve JWT |
| POST | `/auth/logout` | ✅ | Invalida sesión (audit log) |
| GET | `/auth/me` | ✅ | Datos del usuario autenticado |

### 👤 Users
| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| GET | `/users` | ADMIN | Listar todos los usuarios |
| GET | `/users/:id` | ADMIN | Obtener usuario por ID |
| POST | `/users` | ADMIN | Crear usuario |
| PUT | `/users/:id` | ADMIN | Actualizar datos de usuario |
| PATCH | `/users/:id/status` | ADMIN | Activar / desactivar (no auto-desactivación) |

### 🏷️ Catálogos (Categories, Suppliers, Departments)
> Mismo patrón para las 3 rutas: `/categories`, `/suppliers`, `/departments`

| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| GET | `/:catalog` | USER | Listar todos |
| GET | `/:catalog/:id` | USER | Obtener uno |
| POST | `/:catalog` | ADMIN | Crear |
| PUT | `/:catalog/:id` | ADMIN | Actualizar |
| DELETE | `/:catalog/:id` | ADMIN | Eliminar |

### 📦 Products
| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| GET | `/products` | USER | Listar (filtros: categoría, proveedor, búsqueda, paginación) |
| GET | `/products/low-stock` | USER | Productos bajo stock mínimo |
| GET | `/products/:id` | USER | Detalle con imágenes |
| POST | `/products` | ADMIN | Crear producto |
| PUT | `/products/:id` | ADMIN | Actualizar producto |
| DELETE | `/products/:id` | ADMIN | Eliminar producto |
| POST | `/products/:id/images` | ADMIN | Agregar imagen (URL) |
| DELETE | `/products/:id/images/:imgId` | ADMIN | Eliminar imagen |
| PATCH | `/products/:id/images/:imgId/primary` | ADMIN | Marcar imagen como principal |
| POST | `/products/import` | ADMIN | Importar productos desde Excel |

### 📋 Orders (Órdenes / Despachos)
| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| GET | `/orders` | USER | Listar (filtros: tipo, estado, departamento, fechas) |
| GET | `/orders/:id` | USER | Detalle con items |
| POST | `/orders` | USER | Crear orden en estado PENDIENTE |
| PATCH | `/orders/:id/complete` | ADMIN | **Completar → actualiza stock + registra movimientos** |
| PATCH | `/orders/:id/cancel` | ADMIN | Cancelar orden |
| GET | `/orders/:id/pdf` | USER | Exportar orden a PDF |

> ⚠️ **Lógica crítica**: Al completar una orden de ENTRADA se suma stock; de SALIDA se descuenta. Por cada `order_item` se genera un registro en `inventory_movements` con `prev_stock` y `new_stock`.

### 📊 Inventory Movements (Kardex)
| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| GET | `/movements` | USER | Listar (filtros: producto, tipo, departamento, fechas, paginación) |
| GET | `/movements/product/:productId` | USER | Kardex completo de un producto |
| POST | `/movements/adjust` | ADMIN | Ajuste manual de stock |
| GET | `/movements/export` | ADMIN | Exportar Kardex a Excel |

### 🔍 Audit Logs
| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| GET | `/audit` | ADMIN | Listar eventos (paginado, filtros: acción, usuario, fechas) |
| GET | `/audit/export` | ADMIN | Exportar bitácora a Excel |

### 📈 Dashboard
| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| GET | `/dashboard` | USER | KPIs: productos totales, bajo mínimo, órdenes pendientes, últimos movimientos |

---

## ⚙️ Variables de Entorno

Crea un archivo `.env` en la raíz del backend copiando `.env.example`:

```env
# Base de datos
DATABASE_URL="prisma+postgres://localhost:51213/?api_key=..."

# Servidor
PORT=3000
NODE_ENV=development

# JWT
JWT_SECRET=tu_secreto_super_seguro
JWT_EXPIRES_IN=8h

# CORS
CORS_ORIGIN=http://localhost:5173
```

---

## 🚀 Cómo arrancar

### Requisitos
- Node.js 18+
- Prisma Postgres corriendo localmente (o PostgreSQL estándar)

### Instalación
```bash
npm install
```

### Migrar la base de datos
```bash
npx prisma migrate dev --name init
```

### Modo desarrollo (hot reload con tsx)
```bash
npm run dev
```

### Compilar para producción
```bash
npm run build
npm start
```

---

## 🏗️ Convenciones del código

- **Lenguaje**: TypeScript strict mode
- **Controladores**: Funciones async, siempre con try/catch
- **Respuestas**: Helper `sendSuccess` / `sendError` desde `utils/response.ts`
- **Validación**: Schema Zod en cada ruta que recibe body
- **Auditoría**: Todas las acciones críticas (create/update/delete) registran en `audit_logs`
- **Roles**: `ADMIN` puede hacer todo; `USER` tiene acceso de lectura + crear órdenes

---

## 📦 Dependencias principales

| Paquete | Propósito |
|---|---|
| `express` v5 | Framework HTTP |
| `prisma` / `@prisma/client` | ORM y cliente de base de datos |
| `bcryptjs` | Hash de contraseñas |
| `jsonwebtoken` | Autenticación JWT |
| `zod` | Validación de schemas |
| `helmet` | Cabeceras de seguridad HTTP |
| `cors` | Política CORS |
| `morgan` | Logging de requests HTTP |
| `express-rate-limit` | Rate limiting por IP |
| `multer` | Manejo de uploads (Excel) |
| `exceljs` | Importar/exportar Excel |
| `pdfkit` | Generar PDFs de órdenes |
| `tsx` | Ejecutor TypeScript para desarrollo |
| `typescript` | Compilador TypeScript |
