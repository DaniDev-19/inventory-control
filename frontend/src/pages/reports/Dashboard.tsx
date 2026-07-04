import {
  Package,
  AlertTriangle,
  Clock,
  CheckCircle2,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Loader2,
  ServerCrash,
} from 'lucide-react';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import React from 'react';
import { useDashboard } from '../../hooks/useApi';
import type { InventoryMovement } from '../../types/api';

// ── Helpers ───────────────────────────────────────────────────────────────────
function formatDate(iso: string) {
  return new Date(iso).toLocaleString('es-VE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// ── Componente de estado de carga / error ─────────────────────────────────────
function StateBlock({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 text-slate-400">
      {icon}
      <p className="text-sm font-semibold">{label}</p>
    </div>
  );
}

// ── Dashboard principal ───────────────────────────────────────────────────────
export default function Dashboard() {
  const { data, isLoading, isError, refetch, isFetching } = useDashboard();

  if (isLoading) {
    return (
      <StateBlock
        icon={<Loader2 className="w-10 h-10 animate-spin text-amber-500" />}
        label="Cargando indicadores del sistema..."
      />
    );
  }

  if (isError || !data) {
    return (
      <StateBlock
        icon={<ServerCrash className="w-10 h-10 text-red-400" />}
        label="No se pudo conectar con el servidor"
      />
    );
  }

  const { summary, ordersByStatus, recentMovements, topMovedProducts } = data;

  const statusChartData = ordersByStatus.map(o => ({
    name: o.status,
    value: o.count,
  }));

  return (
    <div className="space-y-6">

      {/* ── MÉTRICAS KPI ────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        {/* Total Productos */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Productos en Catálogo
            </span>
            <p className="text-2xl font-bold text-slate-800">
              {summary.totalProducts.toLocaleString()}
            </p>
          </div>
          <div className="bg-slate-100 p-3 rounded-xl">
            <Package className="w-6 h-6 text-slate-600" />
          </div>
        </div>

        {/* Bajo Stock */}
        <div className={`bg-white p-5 rounded-2xl border shadow-sm flex items-center justify-between ${summary.lowStockCount > 0 ? 'border-red-200' : 'border-slate-200'}`}>
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Bajo Stock Mínimo
            </span>
            <p className={`text-2xl font-bold ${summary.lowStockCount > 0 ? 'text-red-600' : 'text-slate-800'}`}>
              {summary.lowStockCount}
            </p>
          </div>
          <div className={`p-3 rounded-xl ${summary.lowStockCount > 0 ? 'bg-red-50 border border-red-200' : 'bg-slate-100'}`}>
            <AlertTriangle className={`w-6 h-6 ${summary.lowStockCount > 0 ? 'text-red-600' : 'text-slate-600'}`} />
          </div>
        </div>

        {/* Órdenes Pendientes */}
        <div className={`bg-white p-5 rounded-2xl border shadow-sm flex items-center justify-between ${summary.pendingOrders > 0 ? 'border-amber-200' : 'border-slate-200'}`}>
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Órdenes Pendientes
            </span>
            <p className={`text-2xl font-bold ${summary.pendingOrders > 0 ? 'text-amber-700' : 'text-slate-800'}`}>
              {summary.pendingOrders}
            </p>
          </div>
          <div className={`p-3 rounded-xl ${summary.pendingOrders > 0 ? 'bg-amber-50 border border-amber-200' : 'bg-slate-100'}`}>
            <Clock className={`w-6 h-6 ${summary.pendingOrders > 0 ? 'text-amber-600' : 'text-slate-600'}`} />
          </div>
        </div>

        {/* Despachos Hoy */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Despachos Completados Hoy
            </span>
            <p className="text-2xl font-bold text-slate-800">
              {summary.completedOrdersToday}
            </p>
          </div>
          <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200">
            <CheckCircle2 className="w-6 h-6 text-emerald-600" />
          </div>
        </div>

      </div>

      {/* ── GRÁFICOS ────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Gráfico: Distribución de Órdenes por Estado */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
              Distribución de Órdenes
            </h3>
            <span className="text-[10px] bg-slate-100 text-slate-600 font-semibold px-2 py-1 rounded-md">
              Estado Actual
            </span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                <YAxis stroke="#94a3b8" fontSize={10} />
                <Tooltip />
                <Bar dataKey="value" fill="#1e293b" radius={[4, 4, 0, 0]} name="Órdenes" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico: Top Productos más Movidos */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
              Top Productos con Más Movimientos
            </h3>
            <span className="text-[10px] bg-slate-100 text-slate-600 font-semibold px-2 py-1 rounded-md">
              Últimos 30 días
            </span>
          </div>
          {topMovedProducts.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-slate-400 text-xs">
              Sin movimientos registrados aún.
            </div>
          ) : (
            <div className="space-y-3 pt-2">
              {topMovedProducts.slice(0, 5).map((prod, i) => (
                <div key={prod.id} className="flex items-center gap-3">
                  <span className="text-[10px] font-bold text-slate-400 w-4 shrink-0">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-800 truncate">{prod.name}</p>
                    <p className="text-[10px] text-slate-400 font-mono">{prod.code}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-extrabold text-amber-600">{prod.movementCount}</span>
                    <p className="text-[9px] text-slate-400">movs.</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* ── MOVIMIENTOS RECIENTES ─────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/30">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
            Movimientos de Inventario Recientes
          </h3>
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center space-x-1.5 text-xs text-amber-700 hover:text-amber-800 font-semibold cursor-pointer transition-colors disabled:opacity-50"
            title="Actualizar la lista de movimientos"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            <span>Actualizar</span>
          </button>
        </div>

        <div className="overflow-x-auto custom-scrollbar-light">
          {recentMovements.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-sm">
              No hay movimientos registrados todavía.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-150 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="p-4 pl-6">Producto</th>
                  <th className="p-4 w-32">Tipo Mov.</th>
                  <th className="p-4 w-20">Cant.</th>
                  <th className="p-4 w-48">Destino / Origen</th>
                  <th className="p-4 w-44">Fecha</th>
                  <th className="p-4 pr-6 w-44">Registrado Por</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {recentMovements.map((mov: InventoryMovement) => (
                  <tr key={mov.id} className="hover:bg-slate-50/60 transition">
                    <td className="p-4 pl-6 font-bold text-slate-800 break-words max-w-[200px]" title={mov.product?.name}>
                      {mov.product?.name ?? `Producto #${mov.productId}`}
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        mov.type === 'ENTRADA'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : mov.type === 'SALIDA'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}>
                        {mov.type === 'ENTRADA' && <ArrowDownRight className="w-3 h-3 mr-0.5" />}
                        {mov.type === 'SALIDA' && <ArrowUpRight className="w-3 h-3 mr-0.5" />}
                        {mov.type}
                      </span>
                    </td>
                    <td className="p-4 font-semibold text-slate-700 font-mono">{mov.quantity}</td>
                    <td className="p-4 text-slate-500 font-medium break-words max-w-[150px]">
                      {mov.department?.name ?? 'N/A'}
                    </td>
                    <td className="p-4 text-slate-400 font-mono text-[11px]">
                      {formatDate(mov.createdAt)}
                    </td>
                    <td className="p-4 pr-6 text-slate-550 font-medium break-words">
                      {mov.user?.name ?? mov.user?.username ?? 'Sistema'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="h-2" />
    </div>
  );
}
