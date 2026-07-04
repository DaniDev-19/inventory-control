import React, { useState } from 'react';
import {
  Search,
  Plus,
  Edit3,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  DollarSign,
  Image as ImageIcon,
  Package,
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2
} from 'lucide-react';
import CustomSelect from '../../components/CustomSelect';
import DeleteConfirmModal from '../../components/DeleteConfirmModal';
import ProductDetailsModal from '../../components/ProductDetailsModal';
import {
  useProducts,
  useCategories,
  useSuppliers,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
  useAddProductImage,
  useDeleteProductImage,
  useSetPrimaryImage
} from '../../hooks/useApi';
import type { Product } from '../../types/api';
import { toast } from 'sonner';

export default function Products() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | number>('ALL');
  const [selectedSupplierId, setSelectedSupplierId] = useState<string | number>('ALL');
  const [page, setPage] = useState(1);

  // Modales
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedProductDetails, setSelectedProductDetails] = useState<Product | null>(null);

  // Form states
  const [formCode, setFormCode] = useState('');
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formCost, setFormCost] = useState('');
  const [formOfferPrice, setFormOfferPrice] = useState('');
  const [formStock, setFormStock] = useState(0);
  const [formMinStock, setFormMinStock] = useState(0);
  const [formCategoryId, setFormCategoryId] = useState<string | number>('NONE');
  const [formSupplierId, setFormSupplierId] = useState<string | number>('NONE');
  const [formWebView, setFormWebView] = useState(true);

  // Local images state (used during creation)
  const [localFormImages, setLocalFormImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');

  // Queries
  const { data: categories = [] } = useCategories();
  const { data: suppliers = [] } = useSuppliers();
  const { data: productsData, isLoading, isFetching } = useProducts({
    page,
    limit: 10,
    search: searchTerm || undefined,
    categoryId: selectedCategoryId === 'ALL' ? undefined : Number(selectedCategoryId),
    supplierId: selectedSupplierId === 'ALL' ? undefined : Number(selectedSupplierId),
  });

  // Mutations
  const createProductMutation = useCreateProduct();
  const updateProductMutation = useUpdateProduct();
  const deleteProductMutation = useDeleteProduct();
  
  const addImageMutation = useAddProductImage();
  const deleteImageMutation = useDeleteProductImage();
  const setPrimaryImageMutation = useSetPrimaryImage();

  // Handlers
  const handleOpenDetails = (product: Product) => {
    setSelectedProductDetails(product);
    setIsDetailsOpen(true);
  };

  const handleOpenDelete = (product: Product) => {
    setProductToDelete(product);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (productToDelete) {
      await deleteProductMutation.mutateAsync(productToDelete.id);
      setIsDeleteOpen(false);
      setProductToDelete(null);
    }
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setFormCode('');
    setFormName('');
    setFormDescription('');
    setFormPrice('');
    setFormCost('');
    setFormOfferPrice('');
    setFormStock(0);
    setFormMinStock(0);
    setFormCategoryId(categories[0]?.id ?? 'NONE');
    setFormSupplierId(suppliers[0]?.id ?? 'NONE');
    setFormWebView(true);
    setLocalFormImages([]);
    setImageUrlInput('');
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormCode(product.code);
    setFormName(product.name);
    setFormDescription(product.description || '');
    setFormPrice(product.price !== null && product.price !== undefined ? product.price.toString() : '');
    setFormCost(product.cost !== null && product.cost !== undefined ? product.cost.toString() : '');
    setFormOfferPrice(product.offerPrice !== null && product.offerPrice !== undefined ? product.offerPrice.toString() : '');
    setFormStock(product.stock);
    setFormMinStock(product.minStock);
    setFormCategoryId(product.categoryId ?? 'NONE');
    setFormSupplierId(product.supplierId ?? 'NONE');
    setFormWebView(product.webView);
    setLocalFormImages([]); // When editing, we manage images from product.images directly
    setImageUrlInput('');
    setIsModalOpen(true);
  };

  // Image actions (immediate or deferred)
  const handleAddImage = async () => {
    const url = imageUrlInput.trim();
    if (!url) return;

    if (editingProduct) {
      // Immediate save
      await addImageMutation.mutateAsync({
        productId: editingProduct.id,
        imageUrl: url,
        isPrimary: editingProduct.images?.length === 0,
      });
      // Refresh current editing product relation in state
      toast.success('Imagen agregada al servidor');
    } else {
      // Deferred creation save
      setLocalFormImages([...localFormImages, url]);
    }
    setImageUrlInput('');
  };

  const handleRemoveImage = async (indexOrImgId: number) => {
    if (editingProduct) {
      // indexOrImgId is imgId
      await deleteImageMutation.mutateAsync({
        productId: editingProduct.id,
        imgId: indexOrImgId,
      });
    } else {
      // indexOrImgId is local index
      setLocalFormImages(localFormImages.filter((_, idx) => idx !== indexOrImgId));
    }
  };

  const handleSetPrimary = async (indexOrImgId: number) => {
    if (editingProduct) {
      await setPrimaryImageMutation.mutateAsync({
        productId: editingProduct.id,
        imgId: indexOrImgId,
      });
    } else {
      const url = localFormImages[indexOrImgId];
      const reordered = [url, ...localFormImages.filter((_, idx) => idx !== indexOrImgId)];
      setLocalFormImages(reordered);
    }
  };

  const handleToggleWebView = async (product: Product) => {
    await updateProductMutation.mutateAsync({
      id: product.id,
      data: { webView: !product.webView },
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    const priceNum = formPrice ? parseFloat(formPrice) : null;
    const costNum = formCost ? parseFloat(formCost) : null;
    const offerPriceNum = formOfferPrice ? parseFloat(formOfferPrice) : null;
    const catId = formCategoryId === 'NONE' ? null : Number(formCategoryId);
    const supId = formSupplierId === 'NONE' ? null : Number(formSupplierId);

    const payload = {
      code: formCode.trim(),
      name: formName.trim(),
      description: formDescription.trim() || null,
      price: priceNum,
      cost: costNum,
      offerPrice: offerPriceNum,
      stock: formStock,
      minStock: formMinStock,
      categoryId: catId,
      supplierId: supId,
      webView: formWebView,
    };

    try {
      if (editingProduct) {
        await updateProductMutation.mutateAsync({ id: editingProduct.id, data: payload });
        setIsModalOpen(false);
      } else {
        const newProd = await createProductMutation.mutateAsync(payload);
        // If there are local images, add them now
        for (let i = 0; i < localFormImages.length; i++) {
          await addImageMutation.mutateAsync({
            productId: newProd.id,
            imageUrl: localFormImages[i],
            isPrimary: i === 0,
          });
        }
        setIsModalOpen(false);
      }
    } catch {
      // Handled by hook toasts
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= (productsData?.meta.totalPages ?? 1)) {
      setPage(newPage);
    }
  };

  // Build select option lists
  const filterCatOptions = [
    { value: 'ALL', label: 'Todas las Categorías' },
    ...categories.map(c => ({ value: c.id, label: c.name }))
  ];

  const filterSupOptions = [
    { value: 'ALL', label: 'Todos los Proveedores' },
    ...suppliers.map(s => ({ value: s.id, label: s.name }))
  ];

  const formCatOptions = [
    { value: 'NONE', label: 'Sin Categoría' },
    ...categories.map(c => ({ value: c.id, label: c.name }))
  ];

  const formSupOptions = [
    { value: 'NONE', label: 'Sin Proveedor' },
    ...suppliers.map(s => ({ value: s.id, label: s.name }))
  ];

  const productsList = productsData?.data ?? [];
  const meta = productsData?.meta;

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-800 flex items-center space-x-2">
            <Package className="w-5 h-5 text-amber-500" />
            <span>Catálogo de Productos</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Administre los artículos de stock, precios y visualización en catálogo.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-slate-900 hover:bg-[#0f2240] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md transition flex items-center justify-center space-x-2 cursor-pointer group"
        >
          <Plus className="w-4 h-4 transition-transform group-hover:scale-110" />
          <span>Agregar Producto</span>
        </button>
      </div>

      {/* Filtros */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3">
        <div className="flex-1 relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="w-4 h-4 text-slate-400" />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
            placeholder="Buscar por nombre o código de barras..."
            className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-100 transition"
          />
        </div>

        <div className="w-full md:w-56 flex items-center space-x-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest shrink-0">Cat:</span>
          <CustomSelect
            options={filterCatOptions}
            value={selectedCategoryId}
            onChange={(val) => { setSelectedCategoryId(val); setPage(1); }}
          />
        </div>

        <div className="w-full md:w-56 flex items-center space-x-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest shrink-0">Prov:</span>
          <CustomSelect
            options={filterSupOptions}
            value={selectedSupplierId}
            onChange={(val) => { setSelectedSupplierId(val); setPage(1); }}
          />
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden relative">
        {(isLoading || isFetching) && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] z-10 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
          </div>
        )}

        <div className="overflow-x-auto custom-scrollbar-light">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-150 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="p-4 pl-6 w-20">Imagen</th>
                <th className="p-4">Info del Artículo</th>
                <th className="p-4 w-44">Categoría</th>
                <th className="p-4 w-32 text-right">Precio Regular</th>
                <th className="p-4 w-32 text-right">Precio Oferta</th>
                <th className="p-4 w-32 text-center">Estado Stock</th>
                <th className="p-4 w-28 text-center">Catálogo Web</th>
                <th className="p-4 pr-6 text-center w-36">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {productsList.length > 0 ? (
                productsList.map((product) => {
                  const isOutOfStock = product.stock <= 0;
                  const isLowStock = product.stock > 0 && product.stock <= product.minStock;
                  
                  const imagesList = product.images?.map(img => img.imageUrl) ?? [];
                  const primaryImage = imagesList.length > 0 ? imagesList[0] : null;

                  return (
                    <tr key={product.id} className="hover:bg-slate-50/50 transition">
                      {/* Imagen */}
                      <td className="p-4 pl-6">
                        {primaryImage ? (
                          <div className="w-10 h-10 rounded-lg border border-slate-200 overflow-hidden bg-slate-50 flex items-center justify-center shadow-sm">
                            <img src={primaryImage} alt={product.name} className="w-full h-full object-cover" />
                          </div>
                        ) : (
                          <div className="w-10 h-10 rounded-lg border border-slate-200 bg-slate-100 flex items-center justify-center text-slate-400">
                            <Package className="w-5 h-5" />
                          </div>
                        )}
                      </td>

                      {/* Info */}
                      <td className="p-4">
                        <div>
                          <p className="font-bold text-slate-800 break-words max-w-[220px]" title={product.name}>
                            {product.name}
                          </p>
                          <code className="text-[10px] text-slate-400 font-mono mt-0.5 block">
                            SKU: {product.code}
                          </code>
                        </div>
                      </td>

                      {/* Categoría */}
                      <td className="p-4">
                        <span className="text-slate-500 font-medium break-words max-w-[140px] block">
                          {product.category?.name ?? <em className="text-slate-350">Ninguna</em>}
                        </span>
                      </td>

                      {/* Precios */}
                      <td className="p-4 text-right font-semibold font-mono text-slate-700">
                        {product.price !== null && product.price !== undefined ? `$${Number(product.price).toFixed(2)}` : '—'}
                      </td>
                      <td className="p-4 text-right font-semibold font-mono text-amber-700">
                        {product.offerPrice !== null && product.offerPrice !== undefined ? `$${Number(product.offerPrice).toFixed(2)}` : '—'}
                      </td>

                      {/* Stock Status */}
                      <td className="p-4 text-center">
                        <div className="inline-flex justify-center">
                          {isOutOfStock ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-red-50 text-red-700 border border-red-200">
                              <XCircle className="w-3 h-3 mr-1" />
                              Agotado
                            </span>
                          ) : isLowStock ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                              <AlertTriangle className="w-3 h-3 mr-1 animate-pulse" />
                              Crítico ({product.stock})
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3 mr-1" />
                              Stock: {product.stock}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Web View */}
                      <td className="p-4 text-center">
                        <button
                          onClick={() => handleToggleWebView(product)}
                          className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[9px] font-bold border transition cursor-pointer ${
                            product.webView
                              ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                              : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'
                          }`}
                        >
                          {product.webView ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                          <span>{product.webView ? 'Web Activo' : 'Web Oculto'}</span>
                        </button>
                      </td>

                      {/* Acciones */}
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center space-x-1.5">
                          <button
                            onClick={() => handleOpenDetails(product)}
                            className="p-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-800 rounded-lg transition cursor-pointer"
                            title="Ver detalles"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => openEditModal(product)}
                            className="p-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-800 rounded-lg transition cursor-pointer"
                            title="Editar"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleOpenDelete(product)}
                            className="p-1.5 bg-white hover:bg-red-50 border border-slate-200 text-slate-500 hover:text-red-750 hover:border-red-300 rounded-lg transition cursor-pointer"
                            title="Eliminar"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 font-semibold">
                    No se encontraron productos.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Paginación */}
        {meta && meta.totalPages > 1 && (
          <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
            <span className="text-xs text-slate-400">
              Mostrando página <strong className="text-slate-700">{meta.page}</strong> de <strong className="text-slate-700">{meta.totalPages}</strong> ({meta.total} productos)
            </span>
            <div className="flex items-center space-x-1.5">
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page <= 1}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition text-slate-500 disabled:opacity-40 disabled:pointer-events-none"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= meta.totalPages}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition text-slate-500 disabled:opacity-40 disabled:pointer-events-none"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal Agregar / Editar */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          
          <div className="relative bg-white w-full max-w-2xl rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-10 max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-150">
            <div className="h-1 w-full bg-gradient-to-r from-slate-800 via-amber-500 to-slate-800" />
            
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">
                {editingProduct ? 'Editar Producto' : 'Registrar Nuevo Producto'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition cursor-pointer font-bold text-xs">
                Cerrar
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-5 custom-scrollbar-light">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Código / SKU <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:border-amber-600 outline-none transition"
                    placeholder="ej: 7501055305102"
                  />
                </div>
                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Nombre del Producto <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:border-amber-600 outline-none transition"
                    placeholder="ej: Papel Bond Carta 75gr"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Descripción</label>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:border-amber-600 outline-none transition resize-none"
                  placeholder="Detalles técnicos..."
                />
              </div>

              {/* Imagenes */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-4">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center space-x-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-slate-500" />
                  <span>Galería de Imágenes</span>
                </h4>

                <div className="flex gap-2 items-end">
                  <div className="flex-1 space-y-1">
                    <label className="text-[10px] font-bold text-slate-550 uppercase tracking-widest block">URL de Imagen</label>
                    <input
                      type="text"
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      placeholder="https://ejemplo.com/imagen.jpg"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:border-amber-500 outline-none transition"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddImage}
                    className="shrink-0 h-[34px] px-4 bg-slate-900 hover:bg-[#0f2240] text-white text-xs font-bold rounded-xl transition cursor-pointer shadow-sm"
                  >
                    + Agregar
                  </button>
                </div>

                {/* Mostrar imagenes del servidor o locales */}
                {editingProduct ? (
                  editingProduct.images && editingProduct.images.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {editingProduct.images.map((img) => (
                        <div key={img.id} className="relative rounded-xl border border-slate-200 bg-white overflow-hidden p-1 flex flex-col shadow-sm">
                          <div className="w-full h-16 rounded-lg overflow-hidden bg-slate-50 flex items-center justify-center">
                            <img src={img.imageUrl} alt="gallery" className="w-full h-full object-cover" />
                          </div>
                          <div className="mt-1 flex items-center justify-between px-1">
                            <button
                              type="button"
                              onClick={() => handleSetPrimary(img.id)}
                              disabled={img.isPrimary}
                              className={`p-1 rounded transition ${img.isPrimary ? 'bg-amber-50 text-amber-600 border border-amber-200' : 'text-slate-400 hover:bg-slate-50'}`}
                            >
                              <Check className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(img.id)}
                              className="p-1 text-slate-400 hover:text-red-650 rounded transition"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                          {img.isPrimary && (
                            <span className="absolute top-2 left-2 bg-amber-500 text-white font-extrabold text-[7px] px-1.5 py-0.5 rounded shadow-sm uppercase tracking-wider">
                              Ppal
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center text-xs text-slate-400 py-2">Sin imágenes registradas</div>
                  )
                ) : (
                  localFormImages.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {localFormImages.map((url, idx) => (
                        <div key={idx} className="relative rounded-xl border border-slate-200 bg-white overflow-hidden p-1 flex flex-col shadow-sm">
                          <div className="w-full h-16 rounded-lg overflow-hidden bg-slate-50 flex items-center justify-center">
                            <img src={url} alt="gallery" className="w-full h-full object-cover" />
                          </div>
                          <div className="mt-1 flex items-center justify-between px-1">
                            <button
                              type="button"
                              onClick={() => handleSetPrimary(idx)}
                              disabled={idx === 0}
                              className={`p-1 rounded transition ${idx === 0 ? 'bg-amber-50 text-amber-600 border border-amber-200' : 'text-slate-400 hover:bg-slate-50'}`}
                            >
                              <Check className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(idx)}
                              className="p-1 text-slate-400 hover:text-red-650 rounded transition"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                          {idx === 0 && (
                            <span className="absolute top-2 left-2 bg-amber-500 text-white font-extrabold text-[7px] px-1.5 py-0.5 rounded shadow-sm uppercase tracking-wider">
                              Ppal
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center text-xs text-slate-400 py-2">Sin imágenes agregadas</div>
                  )
                )}
              </div>

              {/* Precios */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Costo ($)</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      value={formCost}
                      onChange={(e) => setFormCost(e.target.value)}
                      className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:border-amber-600 outline-none transition"
                      placeholder="Opcional"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Precio regular ($)</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:border-amber-600 outline-none transition"
                      placeholder="Opcional"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Precio oferta ($)</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      value={formOfferPrice}
                      onChange={(e) => setFormOfferPrice(e.target.value)}
                      className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:border-amber-600 outline-none transition"
                      placeholder="Opcional"
                    />
                  </div>
                </div>
              </div>

              {/* Stocks */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Stock Físico Inicial</label>
                  <input
                    type="number"
                    step="1"
                    required
                    value={formStock}
                    onChange={(e) => setFormStock(parseInt(e.target.value) || 0)}
                    disabled={!!editingProduct} // El stock de un producto existente se maneja por órdenes o Kardex
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:border-amber-600 outline-none transition disabled:opacity-60"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Alerta Mínimo Stock</label>
                  <input
                    type="number"
                    step="1"
                    required
                    value={formMinStock}
                    onChange={(e) => setFormMinStock(parseInt(e.target.value) || 0)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:border-amber-600 outline-none transition"
                  />
                </div>
              </div>

              {/* Categoria / Proveedor / Web */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Categoría</label>
                  <CustomSelect
                    options={formCatOptions}
                    value={formCategoryId}
                    onChange={(val) => setFormCategoryId(val)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Proveedor</label>
                  <CustomSelect
                    options={formSupOptions}
                    value={formSupplierId}
                    onChange={(val) => setFormSupplierId(val)}
                  />
                </div>
                <div className="space-y-1.5 flex flex-col justify-center">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Publicar en Web</label>
                  <label className="inline-flex items-center cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={formWebView}
                      onChange={(e) => setFormWebView(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="relative w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-600"></div>
                    <span className="ms-3 text-xs font-bold text-slate-700">
                      {formWebView ? 'Sí, visible' : 'No, oculto'}
                    </span>
                  </label>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs border border-slate-200 text-slate-500 rounded-xl hover:bg-slate-50 transition cursor-pointer font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={createProductMutation.isPending || updateProductMutation.isPending}
                  className="px-4 py-2 text-xs bg-slate-900 hover:bg-[#0f2240] text-white rounded-xl transition cursor-pointer font-semibold shadow-sm flex items-center space-x-1"
                >
                  {(createProductMutation.isPending || updateProductMutation.isPending) && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingProduct ? 'Guardar Cambios' : 'Registrar Producto'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        title="¿Eliminar Producto?"
        description={`¿Está seguro de que desea eliminar el producto "${productToDelete?.name}"? Esta acción desvinculará sus registros históricos.`}
      />

      {/* Details Modal */}
      <ProductDetailsModal
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        product={selectedProductDetails}
      />
    </div>
  );
}
