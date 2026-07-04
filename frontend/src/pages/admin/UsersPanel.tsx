import { useState } from 'react';
import {
  Users,
  UserPlus,
  Search,
  Edit2,
  UserCheck,
  UserX,
  Shield,
  UserCog,
  Calendar,
  Eye,
  X,
  Loader2
} from 'lucide-react';
import CustomSelect from '../../components/CustomSelect';
import { useUsers, useCreateUser, useUpdateUser, useSetUserStatus } from '../../hooks/useApi';
import type { User as ApiUser } from '../../types/api';

export default function UsersPanel() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modales
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<ApiUser | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedUserDetail, setSelectedUserDetail] = useState<ApiUser | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'ADMIN' | 'USER'>('USER');
  const [formError, setFormError] = useState('');

  // Hooks
  const { data: users = [], isLoading, isFetching } = useUsers();
  const createUserMutation = useCreateUser();
  const updateUserMutation = useUpdateUser();
  const setUserStatusMutation = useSetUserStatus();

  // Handlers
  const handleOpenCreate = () => {
    setEditingUser(null);
    setName('');
    setUsername('');
    setPassword('');
    setEmail('');
    setRole('USER');
    setFormError('');
    setIsFormOpen(true);
  };

  const handleOpenEdit = (user: ApiUser) => {
    setEditingUser(user);
    setName(user.name || '');
    setUsername(user.username);
    setPassword(''); // Opcional al editar
    setEmail(user.email || '');
    setRole(user.role);
    setFormError('');
    setIsFormOpen(true);
  };

  const handleToggleStatus = async (user: ApiUser) => {
    try {
      await setUserStatusMutation.mutateAsync({
        id: user.id,
        status: !user.status,
      });
    } catch {
      // Toast message is handled by hook
    }
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!username.trim()) {
      setFormError('El nombre de usuario es obligatorio.');
      return;
    }

    if (!editingUser && !password.trim()) {
      setFormError('La contraseña es obligatoria para nuevos usuarios.');
      return;
    }

    try {
      if (editingUser) {
        await updateUserMutation.mutateAsync({
          id: editingUser.id,
          data: {
            name: name.trim() || undefined,
            email: email.trim() || undefined,
            role,
            password: password.trim() || undefined,
          },
        });
        setIsFormOpen(false);
      } else {
        await createUserMutation.mutateAsync({
          username: username.trim(),
          password: password.trim(),
          name: name.trim() || undefined,
          email: email.trim() || undefined,
          role,
        });
        setIsFormOpen(false);
      }
    } catch (err: any) {
      setFormError(err?.response?.data?.message ?? 'Ocurrió un error al guardar.');
    }
  };

  const handleOpenDetail = (user: ApiUser) => {
    setSelectedUserDetail(user);
    setIsDetailOpen(true);
  };

  // Filtrado
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      (u.name || '').toLowerCase().includes(search.toLowerCase()) ||
      u.username.toLowerCase().includes(search.toLowerCase()) ||
      (u.email || '').toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'ACTIVE' && u.status) ||
      (statusFilter === 'INACTIVE' && !u.status);

    return matchesSearch && matchesRole && matchesStatus;
  });

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleDateString('es-VE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-800 flex items-center space-x-2">
            <Users className="w-5 h-5 text-amber-500" />
            <span>Gestión de Usuarios</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Administre las cuentas de acceso al sistema, roles y estados operativos.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="bg-slate-900 hover:bg-[#0f2240] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md transition flex items-center justify-center space-x-2 cursor-pointer group"
        >
          <UserPlus className="w-4 h-4 transition-transform group-hover:scale-110" />
          <span>Agregar Usuario</span>
        </button>
      </div>

      {/* Caja de Filtros */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3">
        <div className="flex-1 relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="w-4 h-4 text-slate-400" />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, usuario o email..."
            className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-805 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-100 transition"
          />
        </div>

        <div className="w-full md:w-56 flex items-center space-x-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest shrink-0">Rol:</span>
          <CustomSelect
            options={[
              { value: 'ALL', label: 'Todos los Roles' },
              { value: 'ADMIN', label: 'Administrador' },
              { value: 'USER', label: 'Operador' },
            ]}
            value={roleFilter}
            onChange={(val) => setRoleFilter(val as string)}
          />
        </div>

        <div className="w-full md:w-56 flex items-center space-x-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest shrink-0">Estado:</span>
          <CustomSelect
            options={[
              { value: 'ALL', label: 'Todos los Estados' },
              { value: 'ACTIVE', label: 'Activo' },
              { value: 'INACTIVE', label: 'Inactivo' },
            ]}
            value={statusFilter}
            onChange={(val) => setStatusFilter(val as string)}
          />
        </div>
      </div>

      {/* Listado de Usuarios */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden relative">
        {(isLoading || isFetching) && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] z-10 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
          </div>
        )}

        <div className="overflow-x-auto custom-scrollbar-light">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-4 px-6">Usuario</th>
                <th className="py-4 px-6">Username / Identificador</th>
                <th className="py-4 px-6">Rol de Sistema</th>
                <th className="py-4 px-6">Fecha Registro</th>
                <th className="py-4 px-6 text-center">Estado</th>
                <th className="py-4 px-6 text-right w-36">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-semibold">
                    No se encontraron usuarios.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/50 transition">
                    {/* Nombre */}
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-105 bg-slate-100 flex items-center justify-center shrink-0 border border-slate-200">
                          {user.role === 'ADMIN' ? (
                            <UserCog className="w-4 h-4 text-amber-600" />
                          ) : (
                            <Users className="w-4 h-4 text-slate-600" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-800 break-words max-w-[200px]" title={user.name || ''}>
                            {user.name || <em className="text-slate-400 font-normal">Sin Nombre</em>}
                          </p>
                          {user.email && <span className="text-[10px] text-slate-400 block">{user.email}</span>}
                        </div>
                      </div>
                    </td>

                    {/* Username */}
                    <td className="py-4 px-6">
                      <code className="bg-slate-100 border border-slate-200 px-2 py-1 rounded text-slate-705 font-mono">
                        {user.username}
                      </code>
                    </td>

                    {/* Rol */}
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md font-bold text-[10px] border ${
                        user.role === 'ADMIN'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}>
                        <Shield className="w-3 h-3 shrink-0" />
                        <span>{user.role === 'ADMIN' ? 'ADMINISTRADOR' : 'OPERADOR'}</span>
                      </span>
                    </td>

                    {/* Fecha de Creación */}
                    <td className="py-4 px-6 text-slate-400">
                      <span className="flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-mono">{formatDate(user.createdAt)}</span>
                      </span>
                    </td>

                    {/* Estado */}
                    <td className="py-4 px-6 text-center">
                      <button
                        onClick={() => handleToggleStatus(user)}
                        disabled={setUserStatusMutation.isPending}
                        className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold transition cursor-pointer disabled:opacity-50 ${
                          user.status
                            ? 'bg-emerald-50 text-emerald-705 border border-emerald-200 hover:bg-emerald-100'
                            : 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
                        }`}
                      >
                        {user.status ? (
                          <>
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>ACTIVO</span>
                          </>
                        ) : (
                          <>
                            <UserX className="w-3.5 h-3.5" />
                            <span>INACTIVO</span>
                          </>
                        )}
                      </button>
                    </td>

                    {/* Acciones */}
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={() => handleOpenDetail(user)}
                          className="p-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-800 rounded-lg transition cursor-pointer"
                          title="Ver detalles"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(user)}
                          className="p-1.5 bg-slate-50 hover:bg-amber-50 border border-slate-200 hover:border-amber-300 rounded-lg text-slate-600 hover:text-amber-700 transition cursor-pointer"
                          title="Editar"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Formulario (Crear/Editar) */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsFormOpen(false)} />
          <div className="relative w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col z-10 animate-in fade-in zoom-in-95 duration-150">
            <div className="h-1 w-full bg-gradient-to-r from-slate-800 via-amber-500 to-slate-800" />
            
            <div className="p-6">
              <h3 className="text-sm font-extrabold text-slate-905 uppercase tracking-wider mb-4">
                {editingUser ? 'Editar Datos del Usuario' : 'Registrar Nuevo Usuario'}
              </h3>

              {formError && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl flex items-center space-x-2">
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleSaveUser} className="space-y-4">
                {/* Nombre */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Nombre Completo
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="ej: Juan Carlos Pérez"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-amber-500 outline-none transition"
                  />
                </div>

                {/* Email */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ej: usuario@empresa.com"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-amber-500 outline-none transition"
                  />
                </div>

                {/* Username */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Nombre de Usuario / SKU <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    disabled={!!editingUser}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="ej: jperez"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-amber-500 outline-none transition disabled:opacity-60"
                  />
                </div>

                {/* Contraseña */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex justify-between">
                    <span>Contraseña {editingUser ? '(Opcional)' : '*'}</span>
                  </label>
                  <input
                    type="password"
                    required={!editingUser}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={editingUser ? '••••••••••' : 'Ingresa contraseña'}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-amber-500 outline-none transition"
                  />
                </div>

                {/* Rol */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Rol en el Sistema
                  </label>
                  <CustomSelect
                    options={[
                      { value: 'ADMIN', label: 'Administrador (Control Total)' },
                      { value: 'USER', label: 'Operador (Entradas y Salidas)' },
                    ]}
                    value={role}
                    onChange={(val) => setRole(val as 'ADMIN' | 'USER')}
                  />
                </div>

                <div className="pt-4 flex items-center justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-655 text-xs font-semibold rounded-xl transition cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={createUserMutation.isPending || updateUserMutation.isPending}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-850 text-white text-xs font-bold rounded-xl transition cursor-pointer shadow-sm flex items-center"
                  >
                    {(createUserMutation.isPending || updateUserMutation.isPending) && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />}
                    <span>Guardar Cambios</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Detalles del Usuario */}
      {isDetailOpen && selectedUserDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsDetailOpen(false)} />
          <div className="relative w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col z-10 animate-in fade-in zoom-in-95 duration-150">
            <div className="h-1.5 w-full bg-gradient-to-r from-slate-800 via-amber-500 to-slate-800" />
            
            <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Información del Usuario</span>
              <button
                onClick={() => setIsDetailOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 text-center border-b border-slate-100 flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center mb-3">
                {selectedUserDetail.role === 'ADMIN' ? (
                  <UserCog className="w-8 h-8 text-amber-600" />
                ) : (
                  <Users className="w-8 h-8 text-slate-550" />
                )}
              </div>
              <h3 className="font-extrabold text-slate-850 text-sm break-words max-w-xs">{selectedUserDetail.name || 'Sin Nombre'}</h3>
              <p className="text-[11px] font-mono text-slate-500 mt-1">@{selectedUserDetail.username}</p>
            </div>

            <div className="p-5 space-y-4 text-xs">
              {selectedUserDetail.email && (
                <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                  <span className="text-slate-450 font-medium">Email:</span>
                  <span className="font-semibold text-slate-700">{selectedUserDetail.email}</span>
                </div>
              )}

              <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                <span className="text-slate-450 font-medium">Rol de Sistema:</span>
                <span className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-md font-bold text-[10px] border ${
                  selectedUserDetail.role === 'ADMIN'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-blue-50 text-blue-700 border-blue-200'
                }`}>
                  <Shield className="w-3 h-3 shrink-0" />
                  <span>{selectedUserDetail.role === 'ADMIN' ? 'ADMINISTRADOR' : 'OPERADOR'}</span>
                </span>
              </div>

              <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                <span className="text-slate-450 font-medium">Estado de Cuenta:</span>
                <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                  selectedUserDetail.status
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-red-50 text-red-700 border-red-200'
                }`}>
                  {selectedUserDetail.status ? 'ACTIVO' : 'INACTIVO'}
                </span>
              </div>

              <div className="flex justify-between items-center pb-1">
                <span className="text-slate-450 font-medium">Registrado el:</span>
                <span className="font-semibold text-slate-700 flex items-center font-mono">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 mr-1.5 shrink-0" />
                  {formatDate(selectedUserDetail.createdAt)}
                </span>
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
    </div>
  );
}
