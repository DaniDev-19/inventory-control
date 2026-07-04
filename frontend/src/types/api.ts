/**
 * Tipos compartidos del dominio de negocio, alineados
 * con el schema de Prisma y los DTOs del backend.
 */

// ── Auth ──────────────────────────────────────────────────────────────────────
export interface AuthUser {
  id: number;
  username: string;
  name: string | null;
  role: 'ADMIN' | 'USER';
}

// ── Catálogos simples ─────────────────────────────────────────────────────────
export interface Category {
  id: number;
  name: string;
  description?: string | null;
  createdAt?: string;
}

export interface Supplier {
  id: number;
  name: string;
  description?: string | null;
  createdAt?: string;
}

export interface Department {
  id: number;
  name: string;
  description?: string | null;
  createdAt?: string;
}

// ── Productos ─────────────────────────────────────────────────────────────────
export interface ProductImage {
  id: number;
  productId: number;
  imageUrl: string;
  isPrimary: boolean;
}

export interface Product {
  id: number;
  code: string;
  name: string;
  description?: string | null;
  price?: number | null;
  cost?: number | null;
  offerPrice?: number | null;
  stock: number;
  minStock: number;
  webView: boolean;
  categoryId?: number | null;
  supplierId?: number | null;
  category?: Category | null;
  supplier?: Supplier | null;
  images?: ProductImage[];
  createdAt?: string;
  updatedAt?: string;
}

// ── Órdenes ──────────────────────────────────────────────────────────────────
export interface OrderItem {
  id: number;
  orderId: number;
  productId: number;
  quantity: number;
  price?: number | null;
  product: {
    id: number;
    code: string;
    name: string;
    stock: number;
  };
}

export interface Order {
  id: number;
  orderNumber: string;
  type: 'ENTRADA' | 'SALIDA';
  status: 'PENDIENTE' | 'COMPLETADO' | 'CANCELADO';
  departmentId?: number | null;
  supplierId?: number | null;
  userId: number;
  items: OrderItem[];
  department?: Department | null;
  supplier?: Supplier | null;
  user?: { id: number; name: string | null; username: string };
  createdAt: string;
  updatedAt: string;
}

// ── Movimientos de Inventario (Kardex) ────────────────────────────────────────
export interface InventoryMovement {
  id: number;
  productId: number;
  userId: number;
  orderId?: number | null;
  type: 'ENTRADA' | 'SALIDA' | 'AJUSTE';
  quantity: number;
  prevStock: number;
  newStock: number;
  price?: number | null;
  concept: string;
  reference?: string | null;
  departmentId?: number | null;
  product?: { id: number; code: string; name: string };
  user?: { id: number; name: string | null; username: string };
  department?: Department | null;
  order?: { id: number; orderNumber: string; type: string } | null;
  createdAt: string;
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
export interface DashboardSummary {
  totalProducts: number;
  lowStockCount: number;
  pendingOrders: number;
  completedOrdersToday: number;
}

export interface DashboardData {
  summary: DashboardSummary;
  ordersByStatus: { status: string; count: number }[];
  recentMovements: InventoryMovement[];
  topMovedProducts: { id: number; code: string; name: string; stock: number; movementCount: number }[];
}

// ── Usuarios ─────────────────────────────────────────────────────────────────
export interface User {
  id: number;
  username: string;
  name?: string | null;
  email?: string | null;
  role: 'ADMIN' | 'USER';
  status: boolean;
  createdAt: string;
  updatedAt: string;
}

// ── Paginación ────────────────────────────────────────────────────────────────
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

// ── Respuesta genérica del backend ────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}
