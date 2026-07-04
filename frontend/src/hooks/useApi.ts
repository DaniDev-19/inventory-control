/**
 * Hooks de React Query para cada módulo.
 * Encapsulan las llamadas a los servicios con cache, loading states y mutaciones.
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  productsService,
  ordersService,
  movementsService,
  catalogsService,
  dashboardService,
  usersService,
  type ProductFilters,
  type OrderFilters,
  type MovementFilters,
} from '../services/api.service';

// ─────────────────────────────────────────────────────────────────────────────
// QUERY KEYS (centralizadas para invalidaciones correctas)
// ─────────────────────────────────────────────────────────────────────────────
export const QueryKeys = {
  products: (filters?: ProductFilters) => ['products', filters] as const,
  product: (id: number) => ['products', id] as const,
  lowStock: () => ['products', 'low-stock'] as const,
  orders: (filters?: OrderFilters) => ['orders', filters] as const,
  order: (id: number) => ['orders', id] as const,
  movements: (filters?: MovementFilters) => ['movements', filters] as const,
  kardex: (productId: number) => ['movements', 'kardex', productId] as const,
  categories: () => ['categories'] as const,
  suppliers: () => ['suppliers'] as const,
  departments: () => ['departments'] as const,
  dashboard: () => ['dashboard'] as const,
  users: () => ['users'] as const,
  user: (id: number) => ['users', id] as const,
};

// ─────────────────────────────────────────────────────────────────────────────
// PRODUCTOS
// ─────────────────────────────────────────────────────────────────────────────
export function useProducts(filters: ProductFilters = {}) {
  return useQuery({
    queryKey: QueryKeys.products(filters),
    queryFn: () => productsService.getAll(filters),
  });
}

export function useProduct(id: number) {
  return useQuery({
    queryKey: QueryKeys.product(id),
    queryFn: () => productsService.getById(id),
    enabled: !!id,
  });
}

export function useLowStockProducts() {
  return useQuery({
    queryKey: QueryKeys.lowStock(),
    queryFn: () => productsService.getLowStock(),
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: productsService.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] });
      toast.success('Producto creado correctamente');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Error al crear el producto');
    },
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof productsService.update>[1] }) =>
      productsService.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] });
      toast.success('Producto actualizado correctamente');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Error al actualizar el producto');
    },
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: productsService.delete,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] });
      toast.success('Producto eliminado correctamente');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'No se pudo eliminar el producto');
    },
  });
}

export function useAddProductImage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, imageUrl, isPrimary }: { productId: number; imageUrl: string; isPrimary?: boolean }) =>
      productsService.addImage(productId, imageUrl, isPrimary),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: QueryKeys.product(variables.productId) });
      qc.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Error al agregar imagen');
    },
  });
}

export function useDeleteProductImage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, imgId }: { productId: number; imgId: number }) =>
      productsService.deleteImage(productId, imgId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Error al eliminar imagen');
    },
  });
}

export function useSetPrimaryImage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, imgId }: { productId: number; imgId: number }) =>
      productsService.setPrimaryImage(productId, imgId),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: QueryKeys.product(variables.productId) });
      qc.invalidateQueries({ queryKey: ['products'] });
      toast.success('Imagen principal establecida');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Error al establecer imagen principal');
    },
  });
}


// ─────────────────────────────────────────────────────────────────────────────
// ÓRDENES
// ─────────────────────────────────────────────────────────────────────────────
export function useOrders(filters: OrderFilters = {}) {
  return useQuery({
    queryKey: QueryKeys.orders(filters),
    queryFn: () => ordersService.getAll(filters),
  });
}

export function useOrder(id: number) {
  return useQuery({
    queryKey: QueryKeys.order(id),
    queryFn: () => ordersService.getById(id),
    enabled: !!id,
  });
}

export function useCreateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ordersService.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['orders'] });
      toast.success('Orden creada correctamente');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Error al crear la orden');
    },
  });
}

export function useCompleteOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ordersService.complete,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['orders'] });
      qc.invalidateQueries({ queryKey: ['products'] });
      qc.invalidateQueries({ queryKey: ['movements'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Orden completada. Stock actualizado.');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Error al completar la orden');
    },
  });
}

export function useCancelOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ordersService.cancel,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['orders'] });
      toast.success('Orden cancelada');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Error al cancelar la orden');
    },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// MOVIMIENTOS
// ─────────────────────────────────────────────────────────────────────────────
export function useMovements(filters: MovementFilters = {}) {
  return useQuery({
    queryKey: QueryKeys.movements(filters),
    queryFn: () => movementsService.getAll(filters),
  });
}

export function useAdjustStock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: movementsService.adjustStock,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['movements'] });
      qc.invalidateQueries({ queryKey: ['products'] });
      toast.success('Ajuste de stock aplicado correctamente');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Error al ajustar el stock');
    },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// CATÁLOGOS
// ─────────────────────────────────────────────────────────────────────────────
export function useCategories() {
  return useQuery({
    queryKey: QueryKeys.categories(),
    queryFn: catalogsService.getCategories,
    staleTime: 5 * 60_000, // Catálogos son más estables: 5 min
  });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: catalogsService.createCategory,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QueryKeys.categories() });
      toast.success('Categoría creada');
    },
    onError: (err: any) => toast.error(err?.response?.data?.message ?? 'Error al crear categoría'),
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: catalogsService.deleteCategory,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QueryKeys.categories() });
      toast.success('Categoría eliminada');
    },
    onError: (err: any) => toast.error(err?.response?.data?.message ?? 'No se puede eliminar: está en uso'),
  });
}

export function useSuppliers() {
  return useQuery({
    queryKey: QueryKeys.suppliers(),
    queryFn: catalogsService.getSuppliers,
    staleTime: 5 * 60_000,
  });
}

export function useCreateSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: catalogsService.createSupplier,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QueryKeys.suppliers() });
      toast.success('Proveedor creado');
    },
    onError: (err: any) => toast.error(err?.response?.data?.message ?? 'Error al crear proveedor'),
  });
}

export function useDeleteSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: catalogsService.deleteSupplier,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QueryKeys.suppliers() });
      toast.success('Proveedor eliminado');
    },
    onError: (err: any) => toast.error(err?.response?.data?.message ?? 'No se puede eliminar: está en uso'),
  });
}

export function useDepartments() {
  return useQuery({
    queryKey: QueryKeys.departments(),
    queryFn: catalogsService.getDepartments,
    staleTime: 5 * 60_000,
  });
}

export function useCreateDepartment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: catalogsService.createDepartment,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QueryKeys.departments() });
      toast.success('Departamento creado');
    },
    onError: (err: any) => toast.error(err?.response?.data?.message ?? 'Error al crear departamento'),
  });
}

export function useDeleteDepartment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: catalogsService.deleteDepartment,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QueryKeys.departments() });
      toast.success('Departamento eliminado');
    },
    onError: (err: any) => toast.error(err?.response?.data?.message ?? 'No se puede eliminar: está en uso'),
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────
export function useDashboard() {
  return useQuery({
    queryKey: QueryKeys.dashboard(),
    queryFn: dashboardService.getData,
    refetchInterval: 60_000, // Auto-refresh cada 1 minuto
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// USUARIOS
// ─────────────────────────────────────────────────────────────────────────────
export function useUsers() {
  return useQuery({
    queryKey: QueryKeys.users(),
    queryFn: usersService.getAll,
  });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: usersService.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QueryKeys.users() });
      toast.success('Usuario creado correctamente');
    },
    onError: (err: any) => toast.error(err?.response?.data?.message ?? 'Error al crear usuario'),
  });
}

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof usersService.update>[1] }) =>
      usersService.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QueryKeys.users() });
      toast.success('Usuario actualizado correctamente');
    },
    onError: (err: any) => toast.error(err?.response?.data?.message ?? 'Error al actualizar usuario'),
  });
}

export function useSetUserStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: boolean }) =>
      usersService.setStatus(id, status),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: QueryKeys.users() });
      toast.success(`Usuario ${data.status ? 'activado' : 'desactivado'}`);
    },
    onError: (err: any) => toast.error(err?.response?.data?.message ?? 'Error al cambiar estado'),
  });
}
