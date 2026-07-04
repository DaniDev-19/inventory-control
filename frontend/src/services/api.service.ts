/**
 * Servicios de la capa de API.
 * Cada módulo exporta funciones que llaman al backend y retornan los datos tipados.
 */
import api from '../lib/axios';
import type {
  Product,
  Order,
  InventoryMovement,
  Category,
  Supplier,
  Department,
  DashboardData,
  User,
  PaginatedResponse,
  ApiResponse,
} from '../types/api';

// ── Tipos auxiliares para requests ───────────────────────────────────────────
export interface ProductFilters {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: number;
  supplierId?: number;
  webView?: boolean;
}

export interface OrderFilters {
  page?: number;
  limit?: number;
  type?: 'ENTRADA' | 'SALIDA';
  status?: 'PENDIENTE' | 'COMPLETADO' | 'CANCELADO';
  departmentId?: number;
  supplierId?: number;
  from?: string;
  to?: string;
}

export interface MovementFilters {
  page?: number;
  limit?: number;
  productId?: number;
  type?: string;
  departmentId?: number;
  from?: string;
  to?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// PRODUCTOS
// ─────────────────────────────────────────────────────────────────────────────
export const productsService = {
  getAll: (filters: ProductFilters = {}) =>
    api.get<ApiResponse<PaginatedResponse<Product>>>('/products', { params: filters })
       .then(r => r.data.data),

  getById: (id: number) =>
    api.get<ApiResponse<Product>>(`/products/${id}`)
       .then(r => r.data.data),

  getLowStock: () =>
    api.get<ApiResponse<Product[]>>('/products/low-stock')
       .then(r => r.data.data),

  create: (data: Partial<Product>) =>
    api.post<ApiResponse<Product>>('/products', data)
       .then(r => r.data.data),

  update: (id: number, data: Partial<Product>) =>
    api.put<ApiResponse<Product>>(`/products/${id}`, data)
       .then(r => r.data.data),

  delete: (id: number) =>
    api.delete<ApiResponse<null>>(`/products/${id}`)
       .then(r => r.data),

  addImage: (productId: number, imageUrl: string, isPrimary = false) =>
    api.post<ApiResponse<{ id: number; imageUrl: string; isPrimary: boolean }>>(
      `/products/${productId}/images`,
      { imageUrl, isPrimary }
    ).then(r => r.data.data),

  deleteImage: (productId: number, imgId: number) =>
    api.delete<ApiResponse<null>>(`/products/${productId}/images/${imgId}`)
       .then(r => r.data),

  setPrimaryImage: (productId: number, imgId: number) =>
    api.patch<ApiResponse<null>>(`/products/${productId}/images/${imgId}/primary`)
       .then(r => r.data),
};

// ─────────────────────────────────────────────────────────────────────────────
// ÓRDENES
// ─────────────────────────────────────────────────────────────────────────────
export const ordersService = {
  getAll: (filters: OrderFilters = {}) =>
    api.get<ApiResponse<{ data: Order[]; meta: { page: number; limit: number; total: number; totalPages: number } }>>(
      '/orders', { params: filters }
    ).then(r => r.data.data),

  getById: (id: number) =>
    api.get<ApiResponse<Order>>(`/orders/${id}`)
       .then(r => r.data.data),

  create: (data: { type: 'ENTRADA' | 'SALIDA'; departmentId?: number; supplierId?: number; items: { productId: number; quantity: number; price?: number | null }[] }) =>
    api.post<ApiResponse<Order>>('/orders', data)
       .then(r => r.data.data),

  complete: (id: number) =>
    api.patch<ApiResponse<Order>>(`/orders/${id}/complete`)
       .then(r => r.data.data),

  cancel: (id: number) =>
    api.patch<ApiResponse<null>>(`/orders/${id}/cancel`)
       .then(r => r.data),

  exportPdf: (id: number) =>
    api.get(`/orders/${id}/pdf`, { responseType: 'blob' })
       .then(r => r.data as Blob),
};

// ─────────────────────────────────────────────────────────────────────────────
// MOVIMIENTOS (KARDEX)
// ─────────────────────────────────────────────────────────────────────────────
export const movementsService = {
  getAll: (filters: MovementFilters = {}) =>
    api.get<ApiResponse<PaginatedResponse<InventoryMovement>>>('/movements', { params: filters })
       .then(r => r.data.data),

  getKardexByProduct: (productId: number, page = 1, limit = 20) =>
    api.get<ApiResponse<{ product: Product; movements: InventoryMovement[]; meta: object }>>(
      `/movements/product/${productId}`, { params: { page, limit } }
    ).then(r => r.data.data),

  adjustStock: (data: { productId: number; quantity: number; type: 'ENTRADA' | 'SALIDA' | 'AJUSTE'; concept: string; reference?: string; departmentId?: number }) =>
    api.post<ApiResponse<Product>>('/movements/adjust', data)
       .then(r => r.data.data),

  exportExcel: (filters: MovementFilters = {}) =>
    api.get('/movements/export', { params: filters, responseType: 'blob' })
       .then(r => r.data as Blob),
};

// ─────────────────────────────────────────────────────────────────────────────
// CATÁLOGOS (Categorías, Proveedores, Departamentos)
// ─────────────────────────────────────────────────────────────────────────────
export const catalogsService = {
  // Categorías
  getCategories: () =>
    api.get<ApiResponse<Category[]>>('/categories').then(r => r.data.data),
  createCategory: (data: { name: string; description?: string }) =>
    api.post<ApiResponse<Category>>('/categories', data).then(r => r.data.data),
  updateCategory: (id: number, data: { name?: string; description?: string }) =>
    api.put<ApiResponse<Category>>(`/categories/${id}`, data).then(r => r.data.data),
  deleteCategory: (id: number) =>
    api.delete<ApiResponse<null>>(`/categories/${id}`).then(r => r.data),

  // Proveedores
  getSuppliers: () =>
    api.get<ApiResponse<Supplier[]>>('/suppliers').then(r => r.data.data),
  createSupplier: (data: { name: string; description?: string }) =>
    api.post<ApiResponse<Supplier>>('/suppliers', data).then(r => r.data.data),
  updateSupplier: (id: number, data: { name?: string; description?: string }) =>
    api.put<ApiResponse<Supplier>>(`/suppliers/${id}`, data).then(r => r.data.data),
  deleteSupplier: (id: number) =>
    api.delete<ApiResponse<null>>(`/suppliers/${id}`).then(r => r.data),

  // Departamentos
  getDepartments: () =>
    api.get<ApiResponse<Department[]>>('/departments').then(r => r.data.data),
  createDepartment: (data: { name: string; description?: string }) =>
    api.post<ApiResponse<Department>>('/departments', data).then(r => r.data.data),
  updateDepartment: (id: number, data: { name?: string; description?: string }) =>
    api.put<ApiResponse<Department>>(`/departments/${id}`, data).then(r => r.data.data),
  deleteDepartment: (id: number) =>
    api.delete<ApiResponse<null>>(`/departments/${id}`).then(r => r.data),
};

// ─────────────────────────────────────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────
export const dashboardService = {
  getData: () =>
    api.get<ApiResponse<DashboardData>>('/dashboard')
       .then(r => r.data.data),
};

// ─────────────────────────────────────────────────────────────────────────────
// USUARIOS
// ─────────────────────────────────────────────────────────────────────────────
export const usersService = {
  getAll: () =>
    api.get<ApiResponse<User[]>>('/users').then(r => r.data.data),

  getById: (id: number) =>
    api.get<ApiResponse<User>>(`/users/${id}`).then(r => r.data.data),

  create: (data: { username: string; password: string; name?: string; email?: string; role: 'ADMIN' | 'USER' }) =>
    api.post<ApiResponse<User>>('/users', data).then(r => r.data.data),

  update: (id: number, data: { password?: string; name?: string; email?: string; role?: string }) =>
    api.put<ApiResponse<User>>(`/users/${id}`, data).then(r => r.data.data),

  setStatus: (id: number, status: boolean) =>
    api.patch<ApiResponse<User>>(`/users/${id}/status`, { status }).then(r => r.data.data),
};
