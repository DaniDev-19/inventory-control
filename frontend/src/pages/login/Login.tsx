import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PackageSearch,
  Key,
  User,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  X,
  Sparkles,
  ArrowLeftRight,
  ClipboardList,
  LayoutDashboard
} from 'lucide-react';
import TermsModal from '../../components/TermsModal';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showTerms, setShowTerms] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!username || !password) {
      setError('Por favor complete todos los campos para continuar.');
      return;
    }
    try {
      await login(username, password);
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      setError(msg ?? 'Credenciales incorrectas. Verifique usuario y contraseña.');
    }
  };

  const handleQuickLogin = (role: 'admin' | 'operator') => {
    setUsername(role === 'admin' ? 'admin' : 'operator');
    setPassword(role === 'admin' ? 'admin123' : 'operator123');
    setError('');
  };

  return (
    <>
      {showTerms && <TermsModal onClose={() => setShowTerms(false)} />}

      {/* ── LANDING PAGE CONTAINER ── */}
      <div className="min-h-screen w-screen bg-[#070e17] font-[Inter] text-slate-300 relative overflow-x-hidden selection:bg-amber-500 selection:text-black">
        
        {/* Glows decorativos de fondo */}
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-blue-500/10 blur-[140px] pointer-events-none" />
        <div className="absolute bottom-[20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-amber-500/5 blur-[120px] pointer-events-none" />

        {/* Patrón de cuadrícula sutil */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.02] mix-blend-overlay"
          style={{
            backgroundImage: 'linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        {/* ── NAVBAR ── */}
        <header className="relative z-10 max-w-7xl mx-auto px-6 py-5 flex items-center justify-between border-b border-white/[0.05]">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-400/20">
              <PackageSearch className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <span className="text-white font-extrabold text-lg tracking-tight">InvControl</span>
              <span className="ml-1.5 text-[10px] font-bold text-amber-400/80 bg-amber-400/10 border border-amber-400/15 px-1.5 py-0.5 rounded-md uppercase tracking-widest">
                v1.0
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full text-[10px]">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
              <span className="text-emerald-400 font-bold uppercase tracking-wider">Demo Online</span>
            </div>
            <button
              onClick={() => setIsLoginModalOpen(true)}
              className="bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs px-4 py-2.5 rounded-xl transition cursor-pointer shadow-md hover:shadow-lg flex items-center space-x-1.5"
            >
              <span>Iniciar Sesión</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* ── HERO SECTION ── */}
        <main className="relative z-10 max-w-7xl mx-auto px-6 pt-12 lg:pt-20 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Columna Texto */}
          <div className="lg:col-span-6 space-y-6 text-left">
            <div className="inline-flex items-center space-x-2 bg-white/[0.03] border border-white/[0.06] rounded-full px-3.5 py-1.5 text-[11px] font-semibold text-slate-350">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
              <span>Plataforma de Auditoría & Control 2026</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight tracking-tight">
              Control de Inventario <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500">
                inteligente y trazable
              </span>
            </h1>

            <p className="text-slate-400 text-sm sm:text-base leading-relaxed max-w-xl">
              Gestiona stock físico, automatiza despachos por sedes, audita movimientos mediante
              Kardex inmutable y monitorea indicadores en tiempo real desde una interfaz institucional premium de alta densidad.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4 pt-2">
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs sm:text-sm px-6 py-3.5 rounded-xl transition cursor-pointer shadow-lg shadow-amber-500/20 hover:shadow-amber-500/35 flex items-center space-x-2"
              >
                <span>Acceder al Sistema</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#features"
                className="bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] text-slate-250 hover:text-white font-bold text-xs sm:text-sm px-6 py-3.5 rounded-xl transition flex items-center justify-center"
              >
                Conocer Módulos
              </a>
            </div>

            {/* Quick trust metrics */}
            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-white/[0.05] max-w-md">
              <div>
                <p className="text-xl sm:text-2xl font-black text-white">100%</p>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-1">Precisión Física</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-black text-white">Kardex</p>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-1">Auditado & Seguro</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-black text-white">MultiSede</p>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-1">Sincronizado</p>
              </div>
            </div>
          </div>

          {/* Columna Mockup Interactivo de UI */}
          <div className="lg:col-span-6 relative">
            
            {/* Anillos y efectos decorativos tras el mockup */}
            <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/5 to-blue-500/5 rounded-3xl blur-3xl pointer-events-none" />
            <div className="absolute -top-8 -right-8 w-24 h-24 bg-amber-500/10 rounded-full blur-xl animate-pulse" />
            
            {/* Panel Principal del Mockup */}
            <div className="relative bg-[#0d1622]/90 border border-white/[0.08] rounded-2xl shadow-2xl shadow-black/60 p-5 overflow-hidden backdrop-blur-md">
              
              {/* Controles de ventana mockup */}
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.06] mb-4">
                <div className="flex space-x-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500/40" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500/40" />
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/40" />
                </div>
                <div className="text-[9px] font-mono text-slate-500 uppercase tracking-widest bg-white/[0.03] px-2.5 py-0.5 rounded border border-white/[0.05]">
                  Dashboard Preview
                </div>
              </div>

              {/* Grid de Métricas en Miniatura */}
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="bg-white/[0.02] border border-white/[0.04] p-3 rounded-xl space-y-1">
                  <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">Artículos</span>
                  <span className="text-sm font-black text-white">12,480</span>
                  <span className="text-[8px] text-emerald-400 font-bold block">+3.2%</span>
                </div>
                <div className="bg-white/[0.02] border border-white/[0.04] p-3 rounded-xl space-y-1">
                  <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">Bajo Stock</span>
                  <span className="text-sm font-black text-amber-400">03</span>
                  <span className="text-[8px] text-amber-500 font-bold block">Acción Req.</span>
                </div>
                <div className="bg-white/[0.02] border border-white/[0.04] p-3 rounded-xl space-y-1">
                  <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">Despachos</span>
                  <span className="text-sm font-black text-blue-400">18 Sede</span>
                  <span className="text-[8px] text-blue-400 font-bold block">Hoy</span>
                </div>
              </div>

              {/* Mock Gráfico de Barras CSS */}
              <div className="bg-white/[0.02] border border-white/[0.04] p-4 rounded-xl mb-4 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-slate-400">Flujo de Inventario (Últimas horas)</span>
                  <div className="flex space-x-2 text-[8px] font-bold">
                    <span className="flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1" /> Entradas</span>
                    <span className="flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 mr-1" /> Salidas</span>
                  </div>
                </div>
                
                {/* Barras de datos representativas */}
                <div className="h-24 flex items-end justify-between gap-2.5 pt-2">
                  {[
                    { ent: 40, sal: 20 },
                    { ent: 65, sal: 45 },
                    { ent: 85, sal: 30 },
                    { ent: 50, sal: 70 },
                    { ent: 95, sal: 55 },
                    { ent: 75, sal: 60 },
                    { ent: 110, sal: 40 },
                  ].map((d, i) => (
                    <div key={i} className="flex-1 flex items-end gap-1 h-full">
                      <div className="bg-emerald-400/70 hover:bg-emerald-400 rounded-t w-full transition-all duration-300" style={{ height: `${(d.ent/120)*100}%` }} />
                      <div className="bg-amber-400/70 hover:bg-amber-400 rounded-t w-full transition-all duration-300" style={{ height: `${(d.sal/120)*100}%` }} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Mock de Tabla de Kardex Reciente */}
              <div className="bg-white/[0.02] border border-white/[0.04] rounded-xl overflow-hidden">
                <div className="p-2.5 bg-white/[0.02] border-b border-white/[0.04] flex justify-between items-center">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Kardex reciente</span>
                  <span className="text-[8px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded font-bold">En Vivo</span>
                </div>
                <div className="p-2.5 space-y-2">
                  {[
                    { action: 'Entrada', art: 'Resmas Papel Carta', qty: '+50', color: 'text-emerald-400 bg-emerald-500/10' },
                    { action: 'Salida', art: 'Tóner HP Laserjet', qty: '-02', color: 'text-amber-400 bg-amber-500/10' },
                    { action: 'Registro', art: 'Mesa de Conferencia', qty: 'Nuevo', color: 'text-blue-400 bg-blue-500/10' },
                  ].map((k, idx) => (
                    <div key={idx} className="flex items-center justify-between text-[10px] pb-1.5 border-b border-white/[0.03] last:border-0 last:pb-0">
                      <div className="flex items-center space-x-2">
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase ${k.color}`}>{k.action}</span>
                        <span className="text-white font-semibold truncate max-w-[120px]">{k.art}</span>
                      </div>
                      <span className="font-mono font-bold text-slate-350">{k.qty}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>

        </main>

        {/* ── SECCIÓN DE CARACTERÍSTICAS ── */}
        <section id="features" className="relative z-10 max-w-7xl mx-auto px-6 py-20 border-t border-white/[0.05]">
          
          <div className="text-center space-y-3 mb-16">
            <p className="text-xs font-bold text-amber-500 uppercase tracking-widest">Características Clave</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Módulos Integrados del Ecosistema</h2>
            <p className="text-slate-500 text-sm max-w-md mx-auto">
              Plataforma diseñada para cumplir con estándares de auditoría corporativa y control logístico interno.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: PackageSearch,
                title: 'Catálogo Centralizado',
                desc: 'Control total de productos con soporte multi-imagen, especificaciones, costos y esquemas de precios configurables.',
                badge: 'Catálogo'
              },
              {
                icon: ArrowLeftRight,
                title: 'Despacho & Trazabilidad',
                desc: 'Flujo temporal de carrito de requerimientos multi-ítem y despacho automático descontando stock en tiempo real.',
                badge: 'Logística'
              },
              {
                icon: ClipboardList,
                title: 'Kardex de Auditoría',
                desc: 'Historial inmutable de movimientos de stock para fiscalización, con filtros por fecha, sede y tipo de transacción.',
                badge: 'Historial'
              },
              {
                icon: LayoutDashboard,
                title: 'Reportes y Métricas',
                desc: 'Estadísticas e indicadores claves que te advierten cuando un artículo está por debajo de los stock de seguridad definidos.',
                badge: 'Análisis'
              }
            ].map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div
                  key={idx}
                  className="bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.05] hover:border-white/[0.08] p-6 rounded-2xl transition-all duration-300 flex flex-col justify-between group shadow-sm"
                >
                  <div className="space-y-4">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-400/20 flex items-center justify-center group-hover:scale-105 transition">
                      <Icon className="w-5 h-5 text-amber-400" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-sm font-extrabold text-white">{feat.title}</h3>
                      <p className="text-xs text-slate-500 leading-relaxed">{feat.desc}</p>
                    </div>
                  </div>
                  <div className="pt-4 mt-4 border-t border-white/[0.03] flex justify-between items-center">
                    <span className="text-[9px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                      {feat.badge}
                    </span>
                    <button
                      onClick={() => setIsLoginModalOpen(true)}
                      className="text-[10px] text-amber-500 hover:text-amber-400 font-bold transition flex items-center space-x-1 cursor-pointer"
                    >
                      <span>Probar</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

        </section>

        {/* ── FOOTER DE LA LANDING ── */}
        <footer className="relative z-10 max-w-7xl mx-auto px-6 py-8 border-t border-white/[0.05] flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-650">
          <span>© 2026 InvControl. Todos los derechos reservados.</span>
          <div className="flex space-x-6">
            <span
              onClick={() => setShowTerms(true)}
              className="hover:text-slate-400 cursor-pointer transition hover:underline"
            >
              Privacidad y Términos Legales
            </span>
            <span>·</span>
            <span className="text-slate-600">Soporte Técnico Especializado</span>
          </div>
        </footer>

      </div>

      {/* ── MODAL INTERACTIVO DE LOGIN ── */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          
          {/* Backdrop de desenfoque y oscurecimiento */}
          <div
            className="fixed inset-0 bg-[#060b13]/85 backdrop-blur-sm transition-opacity"
            onClick={() => setIsLoginModalOpen(false)}
          />

          {/* Tarjeta del Formulario de Login (Modal) */}
          <div className="relative bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-10 max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-150">
            
            {/* Franja superior decorativa */}
            <div className="h-1.5 w-full bg-gradient-to-r from-slate-800 via-amber-500 to-slate-800 shrink-0" />

            {/* Header del Modal */}
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 shrink-0">
              <div className="flex items-center space-x-2">
                <PackageSearch className="w-4 h-4 text-slate-800" />
                <h3 className="font-bold text-slate-800 text-xs uppercase tracking-widest">
                  Acceso Restringido
                </h3>
              </div>
              <button
                onClick={() => setIsLoginModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition cursor-pointer p-1 rounded-lg hover:bg-slate-100"
                title="Cerrar ventana"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Contenedor con Scroll para evitar recortes */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar-light">
              
              <div className="space-y-1">
                <h2 className="text-lg font-black text-slate-900 leading-snug">Iniciar sesión</h2>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Ingrese sus credenciales de acceso asignadas para ingresar al sistema.
                </p>
              </div>

              {/* Mensaje de Error */}
              {error && (
                <div className="flex items-start space-x-2 bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-[11px] leading-relaxed">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Input Usuario */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">
                  Usuario
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="w-4 h-4 text-slate-400" />
                  </span>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-100 transition"
                    placeholder="ej: admin"
                  />
                </div>
              </div>

              {/* Input Contraseña */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">
                    Contraseña
                  </label>
                  <a href="#" className="text-[10px] text-amber-600 hover:text-amber-700 hover:underline font-bold">
                    ¿Olvidó su contraseña?
                  </a>
                </div>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Key className="w-4 h-4 text-slate-400" />
                  </span>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-100 transition"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {/* Botón Ingresar */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-slate-900 hover:bg-[#0f2240] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-2.5 px-4 rounded-xl shadow-sm hover:shadow transition flex items-center justify-center space-x-2 group cursor-pointer text-xs"
              >
                {isLoading ? (
                  <div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Ingresar al sistema</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </>
                )}
              </button>

              {/* Accesos de Demostración */}
              <div className="pt-5 border-t border-slate-100 space-y-3">
                <p className="text-[9px] font-bold text-slate-400 text-center uppercase tracking-widest block">
                  Accesos rápidos — modo demostración
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleQuickLogin('admin')}
                    className="group flex flex-col items-center py-2.5 px-2 bg-slate-50 hover:bg-amber-50 border border-slate-200 hover:border-amber-300 rounded-xl transition cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4 text-slate-450 group-hover:text-amber-600 mb-0.5 transition" />
                    <span className="text-[10px] font-bold text-slate-650 group-hover:text-amber-700 transition">Administrador</span>
                    <span className="text-[8px] text-slate-400">Control total</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickLogin('operator')}
                    className="group flex flex-col items-center py-2.5 px-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl transition cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4 text-slate-450 group-hover:text-blue-600 mb-0.5 transition" />
                    <span className="text-[10px] font-bold text-slate-650 group-hover:text-blue-700 transition">Operador</span>
                    <span className="text-[8px] text-slate-400">Movimientos</span>
                  </button>
                </div>
              </div>

            </form>
          </div>

        </div>
      )}
    </>
  );
}
