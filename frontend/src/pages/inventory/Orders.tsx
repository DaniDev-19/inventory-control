import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Building,
  FileSpreadsheet,
  AlertCircle,
  Eye,
  Trash2,
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
} from 'lucide-react';
import CustomSelect from '../../components/CustomSelect';
import DeleteConfirmModal from '../../components/DeleteConfirmModal';
import OrderDetailsModal from '../../components/OrderDetailsModal';
import {
  useOrders,
  useProducts,
  useDepartments,
  useSuppliers,
  useMovements,
  useCreateOrder,
  useCompleteOrder,
  useCancelOrder
} from '../../hooks/useApi';
import { ordersService, movementsService } from '../../services/api.service';
import type { Order } from '../../types/api';
import { toast } from 'sonner';


// Custom interface for adding items in form cart state
interface CartItem {
  productId: number;
  productName: string;
  quantity: number;
  price: number | null;
  stockAvailable: number;
}

export default function Orders() {
  const [activeTab, setActiveTab] = useState<'orders' | 'kardex'>('orders');
  
  // Pagination states
  const [ordersPage, setOrdersPage] = useState(1);
  const [kardexPage, setKardexPage] = useState(1);

  // Modales
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formType, setFormType] = useState<'ENTRADA' | 'SALIDA'>('SALIDA');
  
  const [formDepartmentId, setFormDepartmentId] = useState<string | number>('NONE');
  const [formSupplierId, setFormSupplierId] = useState<string | number>('NONE');
  const [stockValidationError, setStockValidationError] = useState('');

  // Cart
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartProductId, setCartProductId] = useState<string | number>('NONE');
  const [cartQuantity, setCartQuantity] = useState(1);
  const [cartError, setCartError] = useState('');

  // Cancel Order
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [orderToCancelId, setOrderToCancelId] = useState<number | null>(null);

  // Details Order
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<Order | null>(null);

  // Queries
  const { data: departments = [] } = useDepartments();
  const { data: suppliers = [] } = useSuppliers();
  const { data: productsData } = useProducts({ limit: 150 });
  
  const { data: ordersResponse, isLoading: isLoadingOrders, isFetching: isFetchingOrders } = useOrders({
    page: ordersPage,
    limit: 10,
  });

  const { data: movementsResponse, isLoading: isLoadingKardex, isFetching: isFetchingKardex } = useMovements({
    page: kardexPage,
    limit: 10,
  });

  // Mutations
  const createOrderMutation = useCreateOrder();
  const completeOrderMutation = useCompleteOrder();
  const cancelOrderMutation = useCancelOrder();

  const productsList = productsData?.data ?? [];

  // Actions
  const handleOpenModal = () => {
    setCartItems([]);
    setCartProductId(productsList[0]?.id ?? 'NONE');
    setCartQuantity(1);
    setCartError('');
    setStockValidationError('');
    setFormDepartmentId(departments[0]?.id ?? 'NONE');
    setFormSupplierId(suppliers[0]?.id ?? 'NONE');
    setIsModalOpen(true);
  };

  const handleAddToCart = () => {
    setCartError('');
    if (cartProductId === 'NONE') {
      setCartError('Seleccione un producto válido');
      return;
    }
    const product = productsList.find(p => p.id === Number(cartProductId));
    if (!product) return;

    const alreadyInCartQty = cartItems.find(i => i.productId === product.id)?.quantity ?? 0;
    const totalRequested = alreadyInCartQty + cartQuantity;

    if (formType === 'SALIDA' && totalRequested > product.stock) {
      setCartError(`Stock insuficiente para "${product.name}". Disponible: ${product.stock} u.`);
      return;
    }
    if (cartQuantity < 1) {
      setCartError('La cantidad debe ser al menos 1.');
      return;
    }

    setCartItems(prev => {
      const exists = prev.find(i => i.productId === product.id);
      if (exists) {
        return prev.map(i =>
          i.productId === product.id ? { ...i, quantity: i.quantity + cartQuantity } : i
        );
      }
      return [...prev, {
        productId: product.id,
        productName: product.name,
        quantity: cartQuantity,
        price: product.price ?? 0,
        stockAvailable: product.stock
      }];
    });

    setCartQuantity(1);
  };

  const handleRemoveFromCart = (prodId: number) => {
    setCartItems(prev => prev.filter(i => i.productId !== prodId));
  };

  const handleCreateOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStockValidationError('');

    if (cartItems.length === 0) {
      setStockValidationError('Debe agregar al menos un artículo a la orden.');
      return;
    }

    const payload = {
      type: formType,
      departmentId: formType === 'SALIDA' && formDepartmentId !== 'NONE' ? Number(formDepartmentId) : undefined,
      supplierId: formType === 'ENTRADA' && formSupplierId !== 'NONE' ? Number(formSupplierId) : undefined,
      items: cartItems.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        price: item.price
      }))
    };

    try {
      await createOrderMutation.mutateAsync(payload);
      setIsModalOpen(false);
    } catch {
      // Hook handles Toast
    }
  };

  const handleCompleteOrder = async (orderId: number) => {
    try {
      await completeOrderMutation.mutateAsync(orderId);
    } catch {
      // Handled
    }
  };

  const handleOpenCancel = (orderId: number) => {
    setOrderToCancelId(orderId);
    setIsCancelOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (orderToCancelId !== null) {
      await cancelOrderMutation.mutateAsync(orderToCancelId);
      setIsCancelOpen(false);
      setOrderToCancelId(null);
    }
  };

  const handleOpenDetails = (order: Order) => {
    setSelectedOrderDetails(order);
    setIsDetailsOpen(true);
  };

  const handleExportPdf = async (orderId: number, orderNumber: string) => {
    const t = toast.loading('Generando PDF...');
    try {
      const blob = await ordersService.exportPdf(orderId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Requerimiento-${orderNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      toast.dismiss(t);
      toast.success('PDF exportado correctamente');
    } catch {
      toast.dismiss(t);
      toast.error('Error al exportar PDF');
    }
  };

  const handleExportExcel = async () => {
    const t = toast.loading('Generando archivo Excel...');
    try {
      const blob = await movementsService.exportExcel();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `kardex_inventario_${new Date().toISOString().substring(0, 10)}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      toast.dismiss(t);
      toast.success('Kardex exportado correctamente');
    } catch {
      toast.dismiss(t);
      toast.error('Error al exportar Kardex a Excel');
    }
  };

  // Mappers
  const departmentOptions = departments.map(d => ({ value: d.id, label: d.name }));
  const supplierOptions = suppliers.map(s => ({ value: s.id, label: s.name }));
  
  const productOptions = productsList.map(p => ({
    value: p.id,
    label: `${p.name} (Stock: ${p.stock})`
  }));

  const ordersList = ordersResponse?.data ?? [];
  const ordersMeta = ordersResponse?.meta;

  const kardexList = movementsResponse?.data ?? [];
  const kardexMeta = movementsResponse?.meta;

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleString('es-VE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      {/* TABS Y ACCIONES */}
      <div className="flex justify-between items-center bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex space-x-1">
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center space-x-2 ${
              activeTab === 'orders'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <ArrowLeftRight className="w-4 h-4" />
            <span>Órdenes y Requerimientos</span>
          </button>
          <button
            onClick={() => setActiveTab('kardex')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center space-x-2 ${
              activeTab === 'kardex'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Kardex (Historial de Destino)</span>
          </button>
        </div>

        <button
          onClick={handleOpenModal}
          className="bg-slate-900 hover:bg-[#0f2240] text-white font-bold py-2 px-4 rounded-xl text-xs flex items-center justify-center space-x-1.5 transition cursor-pointer shadow-sm group"
        >
          <Plus className="w-4 h-4 transition-transform group-hover:scale-110" />
          <span>Nueva Orden</span>
        </button>
      </div>

      {/* VISTA 1: ÓRDENES */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden relative">
          {(isLoadingOrders || isFetchingOrders) && (
            <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] z-10 flex items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
            </div>
          )}

          <div className="overflow-x-auto custom-scrollbar-light">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-150 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="p-4 pl-6 w-32">Nro Orden</th>
                  <th className="p-4 w-44">Tipo</th>
                  <th className="p-4 w-56">Sede / Proveedor</th>
                  <th className="p-4 w-32">Cant. Items</th>
                  <th className="p-4 w-28">Estado</th>
                  <th className="p-4 w-48">Creado</th>
                  <th className="p-4 pr-6 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {ordersList.length > 0 ? (
                  ordersList.map((order) => {
                    const totalUnits = order.items.reduce((acc, item) => acc + item.quantity, 0);
                    return (
                      <tr key={order.id} className="hover:bg-slate-50/60 transition">
                        <td className="p-4 pl-6 font-bold text-slate-805 font-mono">{order.orderNumber}</td>
                        <td className="p-4">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                            order.type === 'ENTRADA'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}>
                            {order.type === 'ENTRADA' ? 'ENTRADA / COMPRA' : 'SALIDA / TRASLADO'}
                          </span>
                        </td>
                        <td className="p-4 font-semibold text-slate-705">
                          {order.type === 'SALIDA' ? (
                            <span className="flex items-center">
                              <Building className="w-3.5 h-3.5 text-slate-400 mr-1.5 shrink-0" />
                              {order.department?.name ?? <em className="text-slate-350">No asignado</em>}
                            </span>
                          ) : (
                            <span>{order.supplier?.name ?? <em className="text-slate-350">No asignado</em>}</span>
                          )}
                        </td>
                        <td className="p-4 font-semibold text-slate-800">
                          {totalUnits} unidades
                          <span className="text-[10px] text-slate-400 block font-normal">({order.items.length} art.)</span>
                        </td>
                        <td className="p-4">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                            order.status === 'COMPLETADO'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : order.status === 'PENDIENTE'
                              ? 'bg-yellow-50 text-yellow-800 border-yellow-250'
                              : 'bg-red-50 text-red-800 border-red-200'
                          }`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="p-4 text-slate-500 font-medium font-mono text-[11px]">
                          <div>{formatDate(order.createdAt)}</div>
                          <span className="text-[10px] text-slate-400 block font-sans">Por: {order.user?.name ?? order.user?.username}</span>
                        </td>
                        <td className="p-4 pr-6 text-right">
                          <div className="flex items-center justify-end space-x-1.5">
                            <button
                              onClick={() => handleOpenDetails(order)}
                              className="p-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-650 hover:text-slate-900 rounded-lg transition cursor-pointer"
                              title="Ver detalles"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleExportPdf(order.id, order.orderNumber)}
                              className="p-1.5 bg-slate-50 hover:bg-amber-50 border border-slate-200 text-slate-650 hover:text-amber-705 rounded-lg transition cursor-pointer"
                              title="Exportar PDF"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                            {order.status === 'PENDIENTE' && (
                              <>
                                <button
                                  onClick={() => handleCompleteOrder(order.id)}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 px-2.5 rounded-xl text-[10px] transition cursor-pointer"
                                  title="Aprobar y Despachar"
                                >
                                  Despachar
                                </button>
                                <button
                                  onClick={() => handleOpenCancel(order.id)}
                                  className="bg-white hover:bg-red-50 border border-slate-200 text-slate-600 hover:text-red-700 hover:border-red-200 font-bold py-1.5 px-2.5 rounded-xl text-[10px] transition cursor-pointer"
                                >
                                  Cancelar
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-450 font-semibold">
                      No se encontraron órdenes.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Orders Pagination */}
          {ordersMeta && ordersMeta.totalPages > 1 && (
            <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
              <span className="text-xs text-slate-400">
                Mostrando página <strong className="text-slate-700">{ordersMeta.page}</strong> de <strong className="text-slate-700">{ordersMeta.totalPages}</strong> ({ordersMeta.total} órdenes)
              </span>
              <div className="flex items-center space-x-1.5">
                <button
                  onClick={() => setOrdersPage(ordersPage - 1)}
                  disabled={ordersPage <= 1}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition text-slate-500 disabled:opacity-40 disabled:pointer-events-none"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setOrdersPage(ordersPage + 1)}
                  disabled={ordersPage >= ordersMeta.totalPages}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition text-slate-500 disabled:opacity-40 disabled:pointer-events-none"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* VISTA 2: KARDEX */}
      {activeTab === 'kardex' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden relative">
          {(isLoadingKardex || isFetchingKardex) && (
            <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] z-10 flex items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
            </div>
          )}

          <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide">Kardex de Auditoría y Trazabilidad</h3>
              <p className="text-xs text-slate-500 mt-1 font-medium">Historial del flujo de mercancías y registros.</p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={handleExportExcel}
                className="bg-emerald-650 hover:bg-emerald-700 bg-emerald-600 text-white font-bold py-2 px-3 rounded-xl text-xs flex items-center space-x-1.5 transition cursor-pointer shadow-sm"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Exportar Excel</span>
              </button>
              <div className="flex items-center space-x-2 text-xs text-slate-600 bg-amber-50 border border-amber-250 p-2.5 rounded-xl">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Registros de solo lectura para auditoría.</span>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto custom-scrollbar-light">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-150 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="p-4 pl-6 w-36">Fecha y Hora</th>
                  <th className="p-4 w-60">Producto</th>
                  <th className="p-4 w-32">Tipo</th>
                  <th className="p-4 text-right w-24">Prev. Stock</th>
                  <th className="p-4 text-center w-24">Cant.</th>
                  <th className="p-4 text-left w-24">Resultante</th>
                  <th className="p-4 w-52">Sede / Departamento</th>
                  <th className="p-4">Concepto</th>
                  <th className="p-4 pr-6 w-36">Doc. Ref</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {kardexList.length > 0 ? (
                  kardexList.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/60 transition">
                      <td className="p-4 pl-6 text-slate-400 font-mono">{formatDate(item.createdAt)}</td>
                      <td className="p-4 font-bold text-slate-800 break-words max-w-[200px]" title={item.product?.name}>
                        {item.product?.name ?? `Producto #${item.productId}`}
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          item.type === 'ENTRADA'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : item.type === 'SALIDA'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}>
                          {item.type === 'ENTRADA' && <ArrowDownRight className="w-3 h-3 mr-0.5" />}
                          {item.type === 'SALIDA' && <ArrowUpRight className="w-3 h-3 mr-0.5" />}
                          {item.type}
                        </span>
                      </td>
                      <td className="p-4 text-right font-medium text-slate-400 font-mono">{item.prevStock}</td>
                      <td className="p-4 text-center font-bold text-slate-800 font-mono">
                        {item.type === 'SALIDA' ? '-' : '+'}{item.quantity}
                      </td>
                      <td className="p-4 text-left font-bold text-slate-900 font-mono">{item.newStock}</td>
                      <td className="p-4 font-semibold text-slate-700 break-words max-w-[150px]">
                        <span className="flex items-center">
                          <Building className="w-3.5 h-3.5 text-slate-400 mr-1.5 shrink-0" />
                          {item.department?.name ?? 'N/A'}
                        </span>
                      </td>
                      <td className="p-4 text-slate-500 font-medium break-words max-w-sm" title={item.concept}>{item.concept}</td>
                      <td className="p-4 pr-6 text-slate-750 font-bold font-mono">
                        {item.reference || item.order?.orderNumber || '—'}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={9} className="p-8 text-center text-slate-400 font-semibold">
                      No se encontraron movimientos.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Kardex Pagination */}
          {kardexMeta && kardexMeta.totalPages > 1 && (
            <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
              <span className="text-xs text-slate-400">
                Mostrando página <strong className="text-slate-700">{kardexMeta.page}</strong> de <strong className="text-slate-700">{kardexMeta.totalPages}</strong> ({kardexMeta.total} movimientos)
              </span>
              <div className="flex items-center space-x-1.5">
                <button
                  onClick={() => setKardexPage(kardexPage - 1)}
                  disabled={kardexPage <= 1}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition text-slate-500 disabled:opacity-40 disabled:pointer-events-none"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setKardexPage(kardexPage + 1)}
                  disabled={kardexPage >= kardexMeta.totalPages}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition text-slate-500 disabled:opacity-40 disabled:pointer-events-none"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODAL CREAR ORDEN */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />

          <div className="relative bg-white w-full max-w-2xl rounded-2xl shadow-xl border border-slate-200 z-10 animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[92vh]">
            <div className="h-1 w-full bg-gradient-to-r from-slate-800 via-amber-500 to-slate-800 rounded-t-2xl shrink-0" />

            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 shrink-0">
              <div>
                <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Nueva Orden de Requerimiento</h3>
                <p className="text-[11px] text-slate-400 mt-0.5 font-medium">Agregue los artículos necesarios y confirme el origen/destino.</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-700 transition cursor-pointer p-1" title="Cerrar">✕</button>
            </div>

            <div className="overflow-y-auto custom-scrollbar-light flex-1">
              <form onSubmit={handleCreateOrderSubmit} id="order-form" className="p-6 space-y-5">
                {stockValidationError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl flex items-start space-x-2">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    <span>{stockValidationError}</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Tipo de Orden</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['SALIDA', 'ENTRADA'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => { setFormType(t); setCartError(''); setCartItems([]); }}
                        className={`py-2.5 px-3 text-xs font-bold rounded-xl border transition text-center cursor-pointer ${
                          formType === t
                            ? t === 'SALIDA' ? 'bg-amber-50 border-amber-500 text-amber-800' : 'bg-emerald-50 border-emerald-500 text-emerald-800'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {t === 'SALIDA' ? '📤 Despacho Interno (Salida)' : '📥 Compra / Entrada de Stock'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    {formType === 'SALIDA' ? 'Sede / Departamento Destinatario' : 'Proveedor Origen'}
                  </label>
                  {formType === 'SALIDA' ? (
                    <CustomSelect options={departmentOptions} value={formDepartmentId} onChange={(v) => setFormDepartmentId(v)} />
                  ) : (
                    <CustomSelect options={supplierOptions} value={formSupplierId} onChange={(v) => setFormSupplierId(v)} />
                  )}
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center space-x-1.5">
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>Agregar Artículos a la Orden</span>
                  </h4>

                  {cartError && (
                    <div className="bg-red-50 border border-red-200 text-red-700 text-[11px] p-2.5 rounded-xl flex items-start space-x-2">
                      <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                      <span>{cartError}</span>
                    </div>
                  )}

                  <div className="flex gap-2 items-end">
                    <div className="flex-1 space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Artículo</label>
                      <CustomSelect
                        options={productOptions}
                        value={cartProductId}
                        onChange={(v) => { setCartProductId(v); setCartError(''); }}
                      />
                    </div>
                    <div className="w-24 space-y-1 shrink-0">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Cantidad</label>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={cartQuantity}
                        onChange={(e) => setCartQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:border-amber-500 outline-none transition text-center font-mono"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      className="shrink-0 h-[38px] px-4 bg-slate-900 hover:bg-[#0f2240] text-white text-xs font-bold rounded-xl transition cursor-pointer shadow-sm"
                    >
                      + Agregar
                    </button>
                  </div>

                  {cartItems.length > 0 ? (
                    <div className="border border-slate-200 rounded-xl overflow-hidden mt-1">
                      <table className="w-full text-xs border-collapse">
                        <thead>
                          <tr className="bg-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                            <th className="p-2.5 pl-3 text-left">Artículo</th>
                            <th className="p-2.5 text-center w-20">Cantidad</th>
                            <th className="p-2.5 text-right w-24">Precio U.</th>
                            <th className="p-2.5 w-10" />
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white">
                          {cartItems.map((item) => (
                            <tr key={item.productId} className="hover:bg-slate-50 transition">
                              <td className="p-2.5 pl-3 font-medium text-slate-800 break-words max-w-[180px]">{item.productName}</td>
                              <td className="p-2.5 text-center font-mono font-bold text-slate-700">{item.quantity}</td>
                              <td className="p-2.5 text-right font-mono text-slate-600">
                                {item.price != null ? `$${Number(item.price).toFixed(2)}` : '—'}
                              </td>
                              <td className="p-2.5 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveFromCart(item.productId)}
                                  className="p-1 text-slate-400 hover:text-red-650 hover:bg-red-50 rounded-lg transition cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr className="bg-slate-50 border-t border-slate-200">
                            <td className="p-2.5 pl-3 text-[10px] font-bold text-slate-500 G-wide uppercase" colSpan={2}>
                              Total: {cartItems.reduce((a, i) => a + i.quantity, 0)} u
                            </td>
                            <td className="p-2.5 text-right font-mono font-bold text-slate-800">
                              ${cartItems.reduce((a, i) => a + (Number(i.price) || 0) * i.quantity, 0).toFixed(2)}
                            </td>
                            <td />
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  ) : (
                    <div className="border border-dashed border-slate-300 rounded-xl p-4 text-center text-xs text-slate-400">
                      Sin artículos en el requerimiento.
                    </div>
                  )}
                </div>
              </form>
            </div>

            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between shrink-0">
              <span className="text-[11px] text-slate-400 font-medium">
                {cartItems.length > 0 ? `${cartItems.length} art. · ${cartItems.reduce((a, i) => a + i.quantity, 0)} u` : 'Vacío'}
              </span>
              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs border border-slate-200 text-slate-650 rounded-xl hover:bg-slate-100 transition cursor-pointer font-semibold"
                >
                  Cancelar
                </button>
                <button
                  form="order-form"
                  type="submit"
                  disabled={cartItems.length === 0 || createOrderMutation.isPending}
                  className="px-4 py-2 text-xs bg-slate-900 hover:bg-[#0f2240] text-white rounded-xl transition cursor-pointer font-bold shadow-sm disabled:opacity-40"
                >
                  {createOrderMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1 inline" />}
                  Crear Orden ({cartItems.length})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Details Order Modal */}
      <OrderDetailsModal
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        order={selectedOrderDetails}
      />

      {/* Cancel Order Modal */}
      <DeleteConfirmModal
        isOpen={isCancelOpen}
        onClose={() => setIsCancelOpen(false)}
        onConfirm={handleConfirmCancel}
        confirmText="Confirmar Cancelación"
        title="¿Cancelar Solicitud de Orden?"
        description="Esta acción cambiará el estado de la orden a CANCELADO y no se procesará el inventario."
      />
    </div>
  );
}
