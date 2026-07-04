import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/login/Login';
import Layout from './components/Layout';
import Dashboard from './pages/reports/Dashboard';
import Products from './pages/products/Products';
import Orders from './pages/inventory/Orders';
import AdminPanel from './pages/admin/AdminPanel';
import UsersPanel from './pages/admin/UsersPanel';

// ── Guard de ruta protegida ──────────────────────────────────────────────────
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <>{children}</>;
}

// ── Guard de ruta solo para ADMIN ────────────────────────────────────────────
function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (!user || user.role !== 'ADMIN') {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
}

// ── App principal ────────────────────────────────────────────────────────────
export default function App() {
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <Routes>
      {/* Ruta pública */}
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />}
      />

      {/* Rutas protegidas – dentro del Layout */}
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <Layout user={user} onLogout={logout}>
              <Routes>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/products"  element={<Products />} />
                <Route path="/orders"    element={<Orders />} />
                <Route
                  path="/users"
                  element={
                    <AdminRoute>
                      <UsersPanel />
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <AdminPanel />
                    </AdminRoute>
                  }
                />
                <Route path="/"  element={<Navigate to="/dashboard" replace />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
