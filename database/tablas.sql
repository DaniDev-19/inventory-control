-- =========================================================================
-- ESTRUCTURA DE TABLAS (IDs SERIAL - Control de Inventario Interno)
-- =========================================================================

-- 1. TABLA DE USUARIOS (Login y Roles)
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE,
    name VARCHAR(100),
    role VARCHAR(50) NOT NULL DEFAULT 'USER', -- Ej: 'ADMIN', 'USER'
    status BOOLEAN NOT NULL DEFAULT TRUE,      -- TRUE = activo, FALSE = inactivo
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. TABLA DE CATEGORÍAS (Para agrupación y filtrado)
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(250) NOT NULL,
    description TEXT
);

-- 3. TABLA DE PROVEEDORES (Para compras y origen de stock)
CREATE TABLE suppliers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(250) NOT NULL,
    description TEXT
);

-- 4. TABLA DE DEPARTAMENTOS O SEDES (Destino de despacho interno)
CREATE TABLE departments (
    id SERIAL PRIMARY KEY,
    name VARCHAR(250) NOT NULL,
    description TEXT
);

-- 5. TABLA DE PRODUCTOS (Control de Stock)
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    code VARCHAR(250) UNIQUE NOT NULL,       -- Código de barras o SKU
    name VARCHAR(250) NOT NULL,
    description TEXT,
    price NUMERIC(14, 4) DEFAULT NULL,        -- Opcional (Precio de venta)
    cost NUMERIC(14, 4) DEFAULT NULL,         -- Opcional (Precio de costo)
    offer_price NUMERIC(14, 4) DEFAULT NULL,   -- Opcional (Precio de oferta especial)
    stock INT NOT NULL DEFAULT 0,             -- Cantidad física entera
    min_stock INT NOT NULL DEFAULT 0,         -- Alerta de stock mínimo entero
    category_id INT REFERENCES categories(id) ON DELETE SET NULL,
    supplier_id INT REFERENCES suppliers(id) ON DELETE SET NULL,
    web_view BOOLEAN NOT NULL DEFAULT TRUE,   -- Booleano para control de visibilidad en portal web
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. TABLA DE IMÁGENES DE PRODUCTOS (Soporta múltiples imágenes por producto)
CREATE TABLE product_images (
    id SERIAL PRIMARY KEY,
    product_id INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,                -- Enlace o ruta de almacenamiento de la imagen
    is_primary BOOLEAN NOT NULL DEFAULT FALSE, -- Indica si es la imagen principal
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. TABLA DE ÓRDENES (Requerimientos, Traslados, Despachos, Compras)
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    order_number VARCHAR(50) UNIQUE NOT NULL, -- Código correlativo único de la orden
    type VARCHAR(20) NOT NULL,                -- 'ENTRADA' (Compra), 'SALIDA' (Despacho Interno)
    status VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE', -- 'PENDIENTE', 'COMPLETADO', 'CANCELADO'
    department_id INT REFERENCES departments(id) ON DELETE RESTRICT, -- Sede o área receptora/emisora
    supplier_id INT REFERENCES suppliers(id) ON DELETE RESTRICT,       -- Proveedor (si es orden de compra)
    user_id INT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,       -- Usuario de sistema creador
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. TABLA DE DETALLES DE ÓRDENES (Artículos incluidos en cada orden)
CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id INT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    quantity INT NOT NULL,                    -- Cantidad entera solicitada
    price NUMERIC(14, 4) DEFAULT NULL         -- Precio pactado por unidad (opcional)
);

-- 9. TABLA DE MOVIMIENTOS DE INVENTARIO (Kardex histórico de stock)
CREATE TABLE inventory_movements (
    id SERIAL PRIMARY KEY,
    product_id INT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    department_id INT REFERENCES departments(id) ON DELETE RESTRICT, -- Sede/Departamento relacionado
    order_id INT REFERENCES orders(id) ON DELETE SET NULL,           -- Enlace opcional a orden (trazabilidad)
    type VARCHAR(10) NOT NULL,               -- 'ENTRADA', 'SALIDA', 'AJUSTE'
    quantity INT NOT NULL,                   -- Cantidad de artículos movida (entero positivo)
    prev_stock INT NOT NULL,                 -- Stock antes del movimiento
    new_stock INT NOT NULL,                  -- Stock resultante después del movimiento
    price NUMERIC(14, 4) DEFAULT NULL,       -- Precio unitario de transacción (opcional)
    concept VARCHAR(100) NOT NULL,           -- Detalle (Ej: 'Despacho a Sistemas', 'Ingreso de Proveedor')
    reference VARCHAR(50),                   -- Referencia externa (Ej: Factura o Guía)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. TABLA DE AUDITORÍA (Bitácora de seguridad y eventos críticos)
CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE SET NULL, -- Nullable para logins fallidos o procesos automáticos
    action VARCHAR(50) NOT NULL,             -- 'LOGIN', 'LOGOUT', 'CREATE_PRODUCT', 'UPDATE_PRODUCT', etc.
    table_name VARCHAR(50),                  -- Tabla de base de datos afectada
    record_id VARCHAR(50),                   -- ID del registro afectado en formato texto
    description TEXT NOT NULL,               -- Explicación detallada del evento
    ip_address VARCHAR(45),                  -- IP de origen
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================================
-- ÍNDICES PARA OPTIMIZACIÓN DE CONSULTAS Y FILTRADOS
-- =========================================================================

-- Optimizar la carga de la galería de imágenes de un producto
CREATE INDEX idx_product_images_product ON product_images(product_id);

-- Optimizar filtrado de productos por categoría y proveedor
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_supplier ON products(supplier_id);

-- Optimizar búsquedas en el Kardex por producto (historial cronológico descendente)
CREATE INDEX idx_movements_product_date ON inventory_movements(product_id, created_at DESC);

-- Optimizar búsquedas y filtrados de movimientos por sede/departamento
CREATE INDEX idx_movements_department ON inventory_movements(department_id);

-- Optimizar filtrados de órdenes por sede/departamento y estado del documento
CREATE INDEX idx_orders_department_status ON orders(department_id, status);

-- Optimizar listados y paginación en el reporte de auditoría por fecha
CREATE INDEX idx_audit_logs_date ON audit_logs(created_at DESC);
