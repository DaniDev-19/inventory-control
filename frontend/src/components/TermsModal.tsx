import { X, Shield, FileText, Lock, Users, AlertTriangle, Server } from 'lucide-react';

interface TermsModalProps {
  onClose: () => void;
}

const sections = [
  {
    icon: FileText,
    title: 'Propósito del Sistema',
    content: `InvControl es una plataforma de gestión de inventario diseñada para el control interno de activos, insumos y consumibles dentro de organizaciones públicas y privadas. Su uso está limitado al personal debidamente autorizado por el administrador del sistema.`,
  },
  {
    icon: Users,
    title: 'Responsabilidades del Usuario',
    content: `Cada usuario es responsable de la veracidad y precisión de los datos registrados bajo sus credenciales. Queda estrictamente prohibido compartir contraseñas, registrar movimientos ficticios o manipular información con fines fraudulentos. Toda acción realizada bajo un usuario autenticado es responsabilidad exclusiva de este.`,
  },
  {
    icon: Lock,
    title: 'Seguridad y Confidencialidad',
    content: `Las credenciales de acceso son personales e intransferibles. El sistema registra un historial completo de auditoría de todas las acciones realizadas, incluyendo fecha, hora y dirección IP de origen. El administrador del sistema puede revocar el acceso en cualquier momento sin previo aviso.`,
  },
  {
    icon: Server,
    title: 'Tratamiento de Datos',
    content: `La información registrada en el sistema (productos, movimientos, despachos, usuarios) es propiedad exclusiva de la organización que administra la plataforma. No se comparten datos con terceros. Los datos son almacenados de forma segura en servidores controlados por la organización responsable del despliegue.`,
  },
  {
    icon: Shield,
    title: 'Auditoría e Integridad',
    content: `Todos los movimientos de inventario —entradas, salidas y ajustes— generan registros inmutables en el módulo de Kardex y auditoría. Estos registros no pueden ser eliminados por ningún usuario, incluidos los administradores, con el fin de garantizar la trazabilidad e integridad de la información operativa.`,
  },
  {
    icon: AlertTriangle,
    title: 'Limitación de Responsabilidad',
    content: `La organización administradora del sistema no se hace responsable por pérdidas derivadas del uso indebido de credenciales, datos incorrectos ingresados por el usuario, ni por interrupciones del servicio causadas por factores externos. El uso del sistema implica la aceptación plena de estos términos.`,
  },
];

export default function TermsModal({ onClose }: TermsModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">

      {/* Fondo oscuro */}
      <div
        className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel del modal */}
      <div className="relative w-full max-w-2xl xl:max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[88vh]">

        {/* Franja decorativa superior */}
        <div className="h-1 w-full bg-gradient-to-r from-slate-800 via-amber-500 to-slate-800 shrink-0" />

        {/* Header */}
        <div className="flex items-start justify-between px-6 py-5 border-b border-slate-100 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-slate-900 border border-slate-800">
              <FileText className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Términos de Uso y Política de Privacidad</h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                InvControl · Versión 1.0 · Última actualización: Julio 2026
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer shrink-0"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cuerpo scrolleable */}
        <div className="overflow-y-auto px-6 py-6 space-y-5 flex-1">

          {/* Aviso de aceptación */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start space-x-3">
            <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
            <p className="text-xs text-amber-800 leading-relaxed">
              Al acceder y utilizar InvControl, usted acepta cumplir con los presentes términos y condiciones de uso.
              Si no está de acuerdo con alguno de los puntos descritos, debe abstenerse de utilizar el sistema.
            </p>
          </div>

          {/* Secciones */}
          <div className="space-y-4">
            {sections.map((section, idx) => {
              const Icon = section.icon;
              return (
                <div
                  key={idx}
                  className="bg-slate-50 border border-slate-100 rounded-xl p-5 space-y-2.5"
                >
                  <div className="flex items-center space-x-2.5">
                    <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-slate-200 border border-slate-300 shrink-0">
                      <Icon className="w-3.5 h-3.5 text-slate-600" />
                    </div>
                    <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                      {idx + 1}. {section.title}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed pl-9">
                    {section.content}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Nota final */}
          <p className="text-[11px] text-slate-400 leading-relaxed text-center pt-2 pb-1">
            Para consultas sobre estos términos, contacte al administrador del sistema responsable del despliegue de esta plataforma en su organización.
          </p>
        </div>

        {/* Footer con botón de cierre */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/60 shrink-0 flex justify-end">
          <button
            onClick={onClose}
            className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition cursor-pointer shadow-sm"
          >
            Entendido, cerrar
          </button>
        </div>

      </div>
    </div>
  );
}
