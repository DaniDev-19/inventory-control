/**
 * AuthContext — Gestión global de sesión de usuario.
 *
 * Maneja:
 * - Login real contra el backend (POST /api/auth/login)
 * - Almacenamiento del JWT y datos del usuario en localStorage
 * - Logout con limpieza de estado
 * - Exposición del usuario autenticado a toda la aplicación
 */
import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import { jwtDecode } from 'jwt-decode';
import api from '../lib/axios';
import type { AuthUser } from '../types/api';

// ── Tipos del contexto ────────────────────────────────────────────────────────
interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

interface JwtPayload {
  id: number;
  username: string;
  role: 'ADMIN' | 'USER';
  name?: string | null;
}

// ── Contexto ──────────────────────────────────────────────────────────────────
const AuthContext = createContext<AuthContextValue | null>(null);

// ── Helper: recuperar sesión persistida ───────────────────────────────────────
function getStoredSession(): { user: AuthUser | null; token: string | null } {
  try {
    const token = localStorage.getItem('inv_token');
    const userRaw = localStorage.getItem('inv_user');
    if (!token || !userRaw) return { user: null, token: null };

    // Verificar que el token no ha expirado
    const payload = jwtDecode<{ exp: number }>(token);
    if (payload.exp * 1000 < Date.now()) {
      localStorage.removeItem('inv_token');
      localStorage.removeItem('inv_user');
      return { user: null, token: null };
    }

    return { user: JSON.parse(userRaw) as AuthUser, token };
  } catch {
    return { user: null, token: null };
  }
}

// ── Proveedor ─────────────────────────────────────────────────────────────────
export function AuthProvider({ children }: { children: ReactNode }) {
  const stored = getStoredSession();
  const [user, setUser] = useState<AuthUser | null>(stored.user);
  const [token, setToken] = useState<string | null>(stored.token);
  const [isLoading, setIsLoading] = useState(false);

  const login = useCallback(async (username: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await api.post<{ data: { token: string; user: AuthUser } }>(
        '/auth/login',
        { username, password }
      );

      const { token: newToken, user: newUser } = response.data.data;

      // Decodificar payload del JWT (solo para validar estructura)
      jwtDecode<JwtPayload>(newToken);

      // Persistir en localStorage
      localStorage.setItem('inv_token', newToken);
      localStorage.setItem('inv_user', JSON.stringify(newUser));

      setToken(newToken);
      setUser(newUser);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('inv_token');
    localStorage.removeItem('inv_user');
    setToken(null);
    setUser(null);
  }, []);

  const value: AuthContextValue = {
    user,
    token,
    isAuthenticated: !!user && !!token,
    isLoading,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ── Hook de acceso ────────────────────────────────────────────────────────────
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  }
  return ctx;
}
