import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Layers,
  Truck,
  Building2,
  Search,
  CheckCircle2,
  Eye,
  X,
  Loader2
} from 'lucide-react';
import DeleteConfirmModal from '../../components/DeleteConfirmModal';
import {
  useCategories,
  useSuppliers,
  useDepartments,
  useCreateCategory,
  useDeleteCategory,
  useCreateSupplier,
  useDeleteSupplier,
  useCreateDepartment,
  useDeleteDepartment
} from '../../hooks/useApi';

interface Entity {
  id: number;
  name: string;
  description?: string | null;
}

export default function AdminPanel() {
  const [activeSubTab, setActiveSubTab] = useState<'categories' | 'suppliers' | 'departments'>('categories');

  // Estados de control
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');

  // Modales
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [itemToDeleteId, setItemToDeleteId] = useState<number | null>(null);

  // Detalle Modal
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedItemDetail, setSelectedItemDetail] = useState<Entity | null>(null);

  // Queries
  const { data: categories = [], isLoading: isLoadingCategories, isFetching: isFetchingCategories } = useCategories();
  const { data: suppliers = [], isLoading: isLoadingSuppliers, isFetching: isFetchingSuppliers } = useSuppliers();
  const { data: departments = [], isLoading: isLoadingDepartments, isFetching: isFetchingDepartments } = useDepartments();

  // Mutations
  const createCategoryMutation = useCreateCategory();
  const deleteCategoryMutation = useDeleteCategory();

  const createSupplierMutation = useCreateSupplier();
  const deleteSupplierMutation = useDeleteSupplier();

  const createDepartmentMutation = useCreateDepartment();
  const deleteDepartmentMutation = useDeleteDepartment();

  const isPending =
    createCategoryMutation.isPending ||
    deleteCategoryMutation.isPending ||
    createSupplierMutation.isPending ||
    deleteSupplierMutation.isPending ||
    createDepartmentMutation.isPending ||
    deleteDepartmentMutation.isPending;

  const isLoading = isLoadingCategories || isLoadingSuppliers || isLoadingDepartments || isFetchingCategories || isFetchingSuppliers || isFetchingDepartments;

  // Auxiliares según sub-tab activo
  const getSubTabData = () => {
    switch (activeSubTab) {
      case 'categories':
        return {
          list: categories,
          label: 'Categoría',
          Icon: Layers,
          typeLabel: 'Categoría de Catálogo',
          createMutation: createCategoryMutation,
          deleteMutation: deleteCategoryMutation,
        };
      case 'suppliers':
        return {
          list: suppliers,
          label: 'Proveedor',
          Icon: Truck,
          typeLabel: 'Proveedor de Stock',
          createMutation: createSupplierMutation,
          deleteMutation: deleteSupplierMutation,
        };
      case 'departments':
        return {
          list: departments,
          label: 'Departamento',
          Icon: Building2,
          typeLabel: 'Sede Administrativa / Destino',
          createMutation: createDepartmentMutation,
          deleteMutation: deleteDepartmentMutation,
        };
    }
  };

  const { list, label, Icon, typeLabel, createMutation, deleteMutation } = getSubTabData();

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    try {
      await createMutation.mutateAsync({
        name: newName.trim(),
        description: newDesc.trim() || undefined,
      });
      setNewName('');
      setNewDesc('');
      setShowAddForm(false);
    } catch {
      // Error handled by Toast in hook
    }
  };

  const handleOpenDelete = (id: number) => {
    setItemToDeleteId(id);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (itemToDeleteId !== null) {
      try {
        await deleteMutation.mutateAsync(itemToDeleteId);
        setIsDeleteOpen(false);
        setItemToDeleteId(null);
      } catch {
        // Handled
      }
    }
  };

  const handleOpenDetail = (item: Entity) => {
    setSelectedItemDetail(item);
    setIsDetailOpen(true);
  };

  const filteredList = list.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.description || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* NAVEGACIÓN SUBTABS */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
        <button
          onClick={() => { setActiveSubTab('categories'); setSearchTerm(''); setShowAddForm(false); }}
          className={`py-3 px-4 rounded-xl text-xs font-bold transition cursor-pointer flex flex-col sm:flex-row items-center justify-center space-y-1.5 sm:space-y-0 sm:space-x-2 ${
            activeSubTab === 'categories'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-805 hover:bg-slate-50'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Categorías</span>
        </button>
        <button
          onClick={() => { setActiveSubTab('suppliers'); setSearchTerm(''); setShowAddForm(false); }}
          className={`py-3 px-4 rounded-xl text-xs font-bold transition cursor-pointer flex flex-col sm:flex-row items-center justify-center space-y-1.5 sm:space-y-0 sm:space-x-2 ${
            activeSubTab === 'suppliers'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-850 hover:bg-slate-50'
          }`}
        >
          <Truck className="w-4 h-4" />
          <span>Proveedores</span>
        </button>
        <button
          onClick={() => { setActiveSubTab('departments'); setSearchTerm(''); setShowAddForm(false); }}
          className={`py-3 px-4 rounded-xl text-xs font-bold transition cursor-pointer flex flex-col sm:flex-row items-center justify-center space-y-1.5 sm:space-y-0 sm:space-x-2 ${
            activeSubTab === 'departments'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Sedes / Dptos</span>
        </button>
      </div>

      {/* CONTENEDOR PRINCIPAL */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden relative">
        {(isLoading || isPending) && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] z-10 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
          </div>
        )}

        {/* Cabecera Filtros/Buscar */}
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400" />
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:border-amber-600 outline-none transition"
              placeholder={`Buscar ${label.toLowerCase()}...`}
            />
          </div>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-slate-900 hover:bg-[#0f2240] text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center space-x-1.5 cursor-pointer shadow-sm group"
          >
            <Plus className="w-4 h-4 transition-transform group-hover:scale-110" />
            <span>Registrar {label}</span>
          </button>
        </div>

        {/* Formulario Agregar (Colapsable) */}
        {showAddForm && (
          <div className="p-5 bg-slate-50/55 border-b border-slate-100">
            <form onSubmit={handleAdd} className="space-y-4 max-w-xl">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 animate-pulse" />
                <span>Agregar nueva {label.toLowerCase()}</span>
              </h4>
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Nombre <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:border-amber-600 outline-none transition"
                    placeholder={`ej: Insumos de Sistemas o Proveedor Central`}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Descripción corta</label>
                  <input
                    type="text"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:border-amber-600 outline-none transition"
                    placeholder={`ej: Descripción descriptiva de este registro`}
                  />
                </div>
              </div>
              <div className="flex space-x-2 pt-2">
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="bg-slate-900 hover:bg-[#0f2240] text-white font-bold py-2 px-4 rounded-xl text-xs cursor-pointer shadow-sm flex items-center"
                >
                  {createMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />}
                  <span>Registrar</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 font-semibold py-2 px-4 rounded-xl text-xs cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Tabla de registros */}
        <div className="overflow-x-auto custom-scrollbar-light">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="p-4 pl-6 w-16">ID</th>
                <th className="p-4 w-64">{label}</th>
                <th className="p-4">Descripción</th>
                <th className="p-4 pr-6 text-right w-36">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredList.map((item, idx) => (
                <tr key={item.id} className="hover:bg-slate-50/60 transition">
                  <td className="p-4 pl-6 text-slate-400 font-semibold font-mono">{idx + 1}</td>
                  <td className="p-4 font-bold text-slate-800 flex items-center space-x-2.5">
                    <div className="bg-slate-100 p-1.5 rounded-lg shrink-0 border border-slate-200">
                      <Icon className="w-4 h-4 text-slate-500" />
                    </div>
                    <span className="break-words max-w-[200px]" title={item.name}>{item.name}</span>
                  </td>
                  <td className="p-4 text-slate-550 leading-relaxed font-medium break-words max-w-sm" title={item.description || ''}>
                    {item.description || <em className="text-slate-400">Sin descripción</em>}
                  </td>
                  <td className="p-4 pr-6 text-right">
                    <div className="flex items-center justify-end space-x-1.5">
                      <button
                        onClick={() => handleOpenDetail(item)}
                        className="p-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-800 rounded-lg transition cursor-pointer"
                        title={`Ver detalles completos`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleOpenDelete(item.id)}
                        className="p-1.5 bg-slate-50 hover:bg-red-50 border border-slate-200 text-slate-605 hover:text-red-700 hover:border-red-200 rounded-lg transition cursor-pointer"
                        title={`Eliminar esta ${label.toLowerCase()}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredList.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-400 font-semibold">
                    No se encontraron registros.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Detalle */}
      {isDetailOpen && selectedItemDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsDetailOpen(false)} />
          <div className="relative w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col z-10 animate-in fade-in zoom-in-95 duration-150">
            <div className="h-1.5 w-full bg-gradient-to-r from-slate-800 via-amber-500 to-slate-800" />

            <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">{typeLabel}</span>
              <button
                onClick={() => setIsDetailOpen(false)}
                className="text-slate-400 hover:text-slate-655 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 text-center border-b border-slate-100 flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center mb-3">
                <Icon className="w-8 h-8 text-slate-600" />
              </div>
              <h3 className="font-extrabold text-slate-800 text-sm break-words max-w-xs">{selectedItemDetail.name}</h3>
            </div>

            <div className="p-5 space-y-2 text-xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Descripción</span>
              <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-3 text-slate-600 leading-relaxed break-words">
                {selectedItemDetail.description || <em className="text-slate-400 font-normal">Sin descripción técnica.</em>}
              </div>
            </div>

            <div className="px-5 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setIsDetailOpen(false)}
                className="px-4 py-2 bg-slate-900 hover:bg-[#0f2240] text-white text-xs font-bold rounded-xl transition cursor-pointer shadow-sm"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmación personalizado */}
      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        title={`¿Eliminar ${label}?`}
        description={`¿Está completamente seguro de que desea eliminar este registro de ${label.toLowerCase()}? Esta acción no se puede deshacer y podría afectar o desvincular productos en el catálogo.`}
      />
    </div>
  );
}
