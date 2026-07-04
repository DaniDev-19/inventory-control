import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check, Search } from 'lucide-react';

interface Option {
  value: string | number;
  label: string;
}

interface CustomSelectProps {
  options: Option[];
  value: string | number;
  onChange: (value: string | number) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export default function CustomSelect({
  options,
  value,
  onChange,
  placeholder = 'Seleccione una opción',
  disabled = false,
  className = '',
}: CustomSelectProps) {
  const [isOpen, setIsOpen]   = useState(false);
  const [search, setSearch]   = useState('');
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});

  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef    = useRef<HTMLButtonElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  /* ── Posicionamiento dinámico via Portal para evitar clipping ── */
  const updateDropdownPosition = () => {
    if (!buttonRef.current) return;
    const rect    = buttonRef.current.getBoundingClientRect();
    const vH      = window.innerHeight;
    const spaceBelow = vH - rect.bottom;
    const spaceAbove = rect.top;
    const maxH    = 288; // max-h-72

    // Si no hay espacio abajo pero sí arriba, abre hacia arriba
    const openUp = spaceBelow < maxH && spaceAbove > spaceBelow;

    setDropdownStyle({
      position: 'fixed',
      left:   rect.left,
      width:  rect.width,
      zIndex: 9999,
      ...(openUp
        ? { bottom: vH - rect.top + 4, top: 'auto'  }
        : { top:    rect.bottom + 4,   bottom: 'auto' }),
    });
  };

  const handleOpen = () => {
    if (disabled) return;
    updateDropdownPosition();
    setIsOpen((prev) => !prev);
  };

  /* Cerrar al hacer click fuera */
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        containerRef.current &&
        !containerRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  /* Cerrar al hacer scroll o resize */
  useEffect(() => {
    if (!isOpen) return;
    const close = () => setIsOpen(false);
    window.addEventListener('scroll',  close, true);
    window.addEventListener('resize',  close);
    return () => {
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [isOpen]);

  /* Limpiar búsqueda al cerrar */
  useEffect(() => {
    if (!isOpen) setSearch('');
  }, [isOpen]);

  const filteredOptions = options.filter((opt) =>
    opt.label.toLowerCase().includes(search.toLowerCase()),
  );

  const dropdown = isOpen ? (
    <div
      style={dropdownStyle}
      className="bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-72 animate-in fade-in slide-in-from-top-1 duration-150"
    >
      {/* Buscador interno (listas > 5 ítems) */}
      {options.length > 5 && (
        <div className="flex items-center px-3 py-2 border-b border-slate-100 bg-slate-50 shrink-0">
          <Search className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar..."
            className="w-full bg-transparent text-xs text-slate-700 placeholder-slate-400 focus:outline-none"
          />
        </div>
      )}

      {/* Lista */}
      <div className="overflow-y-auto py-1 custom-scrollbar-light divide-y divide-slate-50/50">
        {filteredOptions.length === 0 ? (
          <div className="px-4 py-3 text-xs text-slate-400 text-center">Sin resultados</div>
        ) : (
          filteredOptions.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault(); // evita blur del input padre
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between px-4 py-2.5 text-xs text-left transition select-none cursor-pointer ${
                  isSelected
                    ? 'bg-amber-500/10 text-amber-600 font-bold'
                    : 'hover:bg-slate-50 text-slate-700 hover:text-slate-900'
                }`}
              >
                <span className="break-words">{opt.label}</span>
                {isSelected && <Check className="w-3.5 h-3.5 text-amber-600 shrink-0 ml-2" />}
              </button>
            );
          })
        )}
      </div>
    </div>
  ) : null;

  return (
    <div
      ref={containerRef}
      className={`relative w-full text-slate-800 ${className} ${disabled ? 'opacity-50 pointer-events-none' : ''}`}
    >
      {/* Botón trigger */}
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        onClick={handleOpen}
        className="w-full flex items-center justify-between bg-slate-50 hover:bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-left shadow-sm focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100 transition cursor-pointer select-none"
      >
        <span className={selectedOption ? 'text-slate-800 font-medium truncate' : 'text-slate-400'}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ml-2 ${
            isOpen ? 'rotate-180 text-amber-500' : ''
          }`}
        />
      </button>

      {/* Portal – renderiza el menú en <body> para evitar clipping */}
      {createPortal(dropdown, document.body)}
    </div>
  );
}
