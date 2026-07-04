import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ArrowLeftRight,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  User,
  PackageSearch,
  Users,
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  user: { name: string | null; role: string } | null;
  onLogout: () => void;
}

const menuItems = [
  { path: '/dashboard', label: 'Dashboard Analítico',    icon: LayoutDashboard, role: 'BOTH' },
  { path: '/products',  label: 'Catálogo de Productos',  icon: Package,         role: 'BOTH' },
  { path: '/orders',    label: 'Órdenes y Despacho',     icon: ArrowLeftRight,  role: 'BOTH' },
  { path: '/users',     label: 'Gestión de Usuarios',    icon: Users,           role: 'ADMIN' },
  { path: '/admin',     label: 'Panel de Configuración', icon: Settings,        role: 'ADMIN' },
];

const mockNotifications = [
  { id: 1, message: 'Alerta: Stock de "Computadora HP ProBook" por debajo del mínimo.',  type: 'warning' },
  { id: 2, message: 'Nueva orden de salida registrada para Sede Sistemas.',               type: 'info'    },
  { id: 3, message: 'Proveedor "Suministros Globales S.A." agregado exitosamente.',       type: 'success' },
];

/* ──────────────────────────────────────────────────────────── */
/* Enlace individual del sidebar                               */
/* ──────────────────────────────────────────────────────────── */
function SidebarLink({
  path,
  label,
  icon: Icon,
  onClick,
}: {
  path: string;
  label: string;
  icon: React.ElementType;
  onClick?: () => void;
}) {
  return (
    <NavLink
      to={path}
      onClick={onClick}
      className={({ isActive }) =>
        `w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm transition cursor-pointer ${
          isActive
            ? 'bg-amber-600/10 text-amber-500 font-semibold border-r-4 border-amber-500'
            : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-amber-500' : 'text-slate-400'}`} />
          <span>{label}</span>
        </>
      )}
    </NavLink>
  );
}

/* ──────────────────────────────────────────────────────────── */
/* Layout principal                                            */
/* ──────────────────────────────────────────────────────────── */
export default function Layout({ children, user, onLogout }: LayoutProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen]       = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const navigate = useNavigate();

  const filteredMenuItems = menuItems.filter(
    (item) => item.role === 'BOTH' || (user && user.role === item.role),
  );

  const handleLogout = () => {
    onLogout();
    navigate('/login', { replace: true });
  };

  /* ── Sidebar compartido (escritorio y móvil) ── */
  const SidebarContent = ({ onClose }: { onClose?: () => void }) => (
    <>
      {/* Logo */}
      <div className="h-16 flex items-center px-5 border-b border-slate-800/70 bg-slate-950 shrink-0">
        <div className="flex items-center space-x-2.5">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-amber-400/10 border border-amber-400/20">
            <PackageSearch className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <span className="font-extrabold text-sm text-slate-100 tracking-tight">InvControl</span>
            <span className="block text-[9px] text-slate-500 font-medium tracking-wide">Sistema de Inventario</span>
          </div>
        </div>
      </div>

      {/* Menú */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto custom-scrollbar">
        {filteredMenuItems.map((item) => (
          <SidebarLink
            key={item.path}
            path={item.path}
            label={item.label}
            icon={item.icon}
            onClick={onClose}
          />
        ))}
      </nav>

      {/* Footer usuario */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40 shrink-0">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-9 h-9 bg-slate-800 border border-slate-700 rounded-xl flex items-center justify-center">
            <User className="w-5 h-5 text-slate-400" />
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-semibold text-slate-200 truncate">{user?.name}</p>
            <span
              className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                user?.role === 'ADMIN'
                  ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                  : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
              }`}
            >
              {user?.role === 'ADMIN' ? 'ADMINISTRADOR' : 'OPERADOR'}
            </span>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center space-x-2 py-2 px-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold transition cursor-pointer"
          title="Cerrar sesión del sistema"
        >
          <LogOut className="w-4 h-4" />
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </>
  );

  /* ── Nombre de la página activa para el header ── */
  const currentPageLabel = menuItems.find((m) =>
    window.location.pathname.startsWith(m.path),
  )?.label ?? 'InvControl';

  return (
    <div className="h-screen w-screen flex bg-slate-100 overflow-hidden">

      {/* SIDEBAR ESCRITORIO */}
      <aside className="hidden lg:flex lg:flex-col lg:w-56 xl:w-64 h-screen sticky top-0 bg-slate-900 text-slate-400 shrink-0 border-r border-slate-800">
        <SidebarContent />
      </aside>

      {/* SIDEBAR MÓVIL (slide-over) */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="relative flex flex-col w-64 max-w-xs bg-slate-900 text-slate-400 border-r border-slate-800 h-full">
            {/* Botón cerrar */}
            <div className="absolute top-0 right-0 -mr-12 pt-4">
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="ml-1 flex items-center justify-center h-10 w-10 rounded-full bg-slate-800 text-white cursor-pointer"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <SidebarContent onClose={() => setIsMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      {/* ÁREA DE CONTENIDO */}
      <div className="flex-1 flex flex-col min-w-0 w-0 overflow-hidden">

        {/* HEADER */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 shrink-0 z-10">
          {/* Izquierda */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
              title="Abrir menú lateral"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div>
              <p className="text-xs text-slate-400 font-medium hidden sm:block uppercase tracking-wider">
                Sistema de Gestión
              </p>
              <h2 className="text-sm sm:text-base font-bold text-slate-800">{currentPageLabel}</h2>
            </div>
          </div>

          {/* Derecha */}
          <div className="flex items-center space-x-4">
            {/* Notificaciones */}
            <div className="relative">
              <button
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 relative transition cursor-pointer"
                title="Ver notificaciones"
              >
                <Bell className="w-5 h-5 text-slate-500" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-500 rounded-full" />
              </button>

              {isNotificationsOpen && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setIsNotificationsOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-2xl shadow-xl z-30 py-2">
                    <div className="px-4 py-2 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                      <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Notificaciones</span>
                      <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded-full">
                        {mockNotifications.length} Pendientes
                      </span>
                    </div>
                    <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                      {mockNotifications.map((notif) => (
                        <div key={notif.id} className="p-3 text-xs text-slate-600 hover:bg-slate-50 transition">
                          <p className="leading-normal">{notif.message}</p>
                          <span className="text-[9px] text-slate-400 mt-1 block">Hace 10 min</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="h-6 w-px bg-slate-200" />

            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-bold text-slate-700">{user?.name}</span>
              <span className="text-[10px] text-slate-400 font-medium">
                {user?.role === 'ADMIN' ? 'Control Total' : 'Operador de Stock'}
              </span>
            </div>
            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center border border-slate-300">
              <User className="w-4 h-4 text-slate-600" />
            </div>
          </div>
        </header>

        {/* CONTENIDO */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-5 lg:p-6 xl:p-8 bg-slate-50 custom-scrollbar-light">
          {children}
        </main>
      </div>
    </div>
  );
}
