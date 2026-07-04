import { X, Package } from 'lucide-react';
import type { Product } from '../types/api';

interface ProductDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
}

export default function ProductDetailsModal({ isOpen, onClose, product }: ProductDetailsModalProps) {
  if (!isOpen || !product) return null;

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= product.minStock;
  
  // Extraer las imágenes del nuevo formato
  const imagesList = product.images?.map(img => img.imageUrl) ?? [];
  const hasImages = imagesList.length > 0;
  const primaryImage = hasImages ? imagesList[0] : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
      
      {/* Modal Container */}
      <div className="relative bg-white w-full max-w-lg rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[90vh]">
        <div className="h-1.5 w-full bg-gradient-to-r from-slate-800 via-amber-500 to-slate-800 shrink-0" />
        
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 shrink-0">
          <div className="flex items-center space-x-2">
            <Package className="w-5 h-5 text-slate-500" />
            <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider">
              Detalles del Producto
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition cursor-pointer font-bold text-xs p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 text-xs text-slate-700 overflow-y-auto custom-scrollbar-light flex-1">
          
          {/* Image & Title Header */}
          <div className="pb-4 border-b border-slate-100 flex flex-col items-center space-y-3">
            {hasImages ? (
              <div className="w-28 h-28 rounded-xl border border-slate-200 overflow-hidden bg-slate-50 flex items-center justify-center shadow-inner">
                <img
                  src={primaryImage!}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-28 h-28 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 flex items-center justify-center text-slate-350">
                <Package className="w-10 h-10" />
              </div>
            )}

            {/* Gallery thumbnails if multiple */}
            {imagesList.length > 1 && (
              <div className="flex space-x-1.5 overflow-x-auto py-1 max-w-full">
                {imagesList.map((img, i) => (
                  <div key={i} className="w-10 h-10 rounded-md border border-slate-200 overflow-hidden shrink-0">
                    <img src={img} alt={`thumbnail-${i}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}

            <div className="text-center">
              <h4 className="font-extrabold text-slate-800 text-sm break-words max-w-sm mb-1">{product.name}</h4>
              <span className="font-mono text-[9px] bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-slate-500 font-bold">
                SKU: {product.code}
              </span>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-200/50">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Descripción / Especificaciones</span>
            <p className="text-slate-600 leading-relaxed break-words">
              {product.description || 'Sin descripción técnica registrada.'}
            </p>
          </div>

          {/* Grid de Parametros */}
          <div className="grid grid-cols-2 gap-4">
            
            {/* Categoría y Proveedor */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block border-b border-slate-100 pb-0.5">Clasificación</span>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Categoría:</span>
                <span className="font-bold text-slate-800">{product.category?.name ?? 'Ninguna'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Proveedor:</span>
                <span className="font-bold text-slate-800 break-words max-w-[100px] text-right" title={product.supplier?.name ?? 'Ninguno'}>{product.supplier?.name ?? 'Ninguno'}</span>
              </div>
            </div>

            {/* Configuración Stock */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block border-b border-slate-100 pb-0.5">Inventario</span>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Estado Stock:</span>
                {isOutOfStock ? (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold bg-red-50 text-red-700 border border-red-200">
                    Agotado
                  </span>
                ) : isLowStock ? (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                    Crítico
                  </span>
                ) : (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                    Óptimo
                  </span>
                )}
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Stock Actual:</span>
                <span className="font-bold text-slate-800 font-mono">{product.stock} u</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Stock Mínimo:</span>
                <span className="font-semibold text-slate-600 font-mono">{product.minStock} u</span>
              </div>
            </div>

          </div>

          {/* Pricing Grid */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 space-y-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block border-b border-slate-200/50 pb-1">Esquema de Precios</span>
            
            <div className="grid grid-cols-3 gap-2 text-center">
              <div>
                <span className="text-slate-500 text-[10px] block mb-0.5">Costo Unitario</span>
                <span className="font-mono font-bold text-slate-700 text-xs">
                  {product.cost !== null && product.cost !== undefined ? `$${Number(product.cost).toFixed(2)}` : '—'}
                </span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block mb-0.5">Precio Regular</span>
                <span className="font-mono font-extrabold text-slate-850 text-xs">
                  {product.price !== null && product.price !== undefined ? `$${Number(product.price).toFixed(2)}` : '—'}
                </span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block mb-0.5">Precio Oferta</span>
                <span className="font-mono font-bold text-amber-705 text-xs">
                  {product.offerPrice !== null && product.offerPrice !== undefined ? `$${Number(product.offerPrice).toFixed(2)}` : '—'}
                </span>
              </div>
            </div>
          </div>

          {/* Web catalog parameters */}
          <div className="flex justify-between items-center bg-slate-50/50 p-3 rounded-xl border border-slate-200/40">
            <span className="text-slate-500 font-medium">Publicación en Catálogo Web:</span>
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
              product.webView 
                ? 'bg-emerald-50 text-emerald-700 border-emerald-250' 
                : 'bg-slate-100 text-slate-500 border-slate-250'
            }`}>
              {product.webView ? 'Visible en Web' : 'Privado / Oculto'}
            </span>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="px-5 py-4 border-t border-slate-100 bg-slate-50 flex justify-end">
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
