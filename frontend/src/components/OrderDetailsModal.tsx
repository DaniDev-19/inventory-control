import { Calendar, Building, FileText, User, ShoppingBag } from 'lucide-react';
import type { Order } from '../types/api';

interface OrderDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order | null;
}

export default function OrderDetailsModal({ isOpen, onClose, order }: OrderDetailsModalProps) {
  if (!isOpen || !order) return null;

  const totalQuantity = order.items.reduce((acc, item) => acc + item.quantity, 0);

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
      
      {/* Modal Container */}
      <div className="relative bg-white w-full max-w-2xl rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[90vh]">
        <div className="h-1.5 w-full bg-gradient-to-r from-slate-800 via-amber-500 to-slate-800" />
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center space-x-2">
            <FileText className="w-5 h-5 text-slate-500" />
            <h3 className="font-extrabold text-slate-850 text-xs uppercase tracking-wider">
              Detalle de Requerimiento: <span className="font-mono text-slate-900">{order.orderNumber}</span>
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-655 transition cursor-pointer font-bold text-xs p-1"
          >
            Cerrar
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar-light">
          
          {/* Metadata Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Info General */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 space-y-3">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-200/50 pb-1">General</h4>
              
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Tipo de Orden:</span>
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                  order.type === 'ENTRADA' 
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}>
                  {order.type === 'ENTRADA' ? 'ENTRADA / COMPRA' : 'SALIDA / TRASLADO'}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Estado Actual:</span>
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                  order.status === 'COMPLETADO'
                    ? 'bg-emerald-50 text-emerald-750 border-emerald-250'
                    : order.status === 'PENDIENTE'
                    ? 'bg-yellow-50 text-yellow-800 border-yellow-200'
                    : 'bg-red-50 text-red-800 border-red-200'
                }`}>
                  {order.status}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Fecha Registro:</span>
                <span className="font-semibold text-slate-700 flex items-center font-mono text-[11px]">
                  <Calendar className="w-3 h-3 text-slate-400 mr-1" />
                  {formatDate(order.createdAt)}
                </span>
              </div>
            </div>

            {/* Sede y Responsable */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 space-y-3">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-200/50 pb-1">Procedencia / Responsabilidad</h4>
              
              <div className="flex items-start justify-between text-xs">
                <span className="text-slate-500 mt-0.5">{order.type === 'SALIDA' ? 'Sede Destino:' : 'Proveedor Origen:'}</span>
                <span className="font-bold text-slate-800 flex items-center max-w-[160px] text-right break-words">
                  <Building className="w-3 h-3 text-slate-400 mr-1 shrink-0" />
                  {order.type === 'SALIDA' ? (order.department?.name ?? 'No Definido') : (order.supplier?.name ?? 'No Definido')}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Registrado Por:</span>
                <span className="font-semibold text-slate-700 flex items-center">
                  <User className="w-3 h-3 text-slate-400 mr-1" />
                  {order.user?.name ?? order.user?.username ?? 'Sistema'}
                </span>
              </div>
            </div>

          </div>

          {/* Items Table */}
          <div className="space-y-2">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center space-x-1.5">
              <ShoppingBag className="w-3.5 h-3.5 text-slate-500" />
              <span>Listado de Artículos Solicitados</span>
            </h4>
            
            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="p-3 pl-4">Descripción del Producto</th>
                    <th className="p-3 text-center w-24">Cantidad</th>
                    <th className="p-3 text-right w-28">Precio Unitario</th>
                    <th className="p-3 pr-4 text-right w-28">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {order.items.map((item, idx) => {
                    const price = item.price || 0;
                    const subtotal = item.quantity * price;
                    return (
                      <tr key={idx} className="hover:bg-slate-50/50 transition">
                        <td className="p-3 pl-4 font-bold text-slate-800 break-words max-w-xs">
                          {item.product?.name ?? `Producto #${item.productId}`}
                        </td>
                        <td className="p-3 text-center font-bold text-slate-800 font-mono">{item.quantity}</td>
                        <td className="p-3 text-right font-medium text-slate-500 font-mono">
                          {item.price !== null && item.price !== undefined ? `$${Number(price).toFixed(2)}` : '—'}
                        </td>
                        <td className="p-3 pr-4 text-right font-bold text-slate-800 font-mono">
                          {item.price !== null && item.price !== undefined ? `$${Number(subtotal).toFixed(2)}` : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Resumen Totales */}
            <div className="flex justify-end pt-2">
              <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 space-y-1.5 w-64 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Total Unidades:</span>
                  <span className="font-bold text-slate-800 font-mono">{totalQuantity} u</span>
                </div>
                {order.items.some(i => i.price !== null && i.price !== undefined) && (
                  <div className="flex justify-between border-t border-slate-200 pt-1.5 text-slate-900 font-extrabold">
                    <span>Costo Estimado:</span>
                    <span className="font-mono text-amber-700">
                      ${order.items.reduce((acc, i) => acc + (i.quantity * (Number(i.price) || 0)), 0).toFixed(2)}
                    </span>
                  </div>
                )}
              </div>
            </div>

          </div>

        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-[#0f2240] text-white text-xs font-bold rounded-xl transition cursor-pointer shadow-sm"
          >
            Aceptar
          </button>
        </div>

      </div>
    </div>
  );
}
