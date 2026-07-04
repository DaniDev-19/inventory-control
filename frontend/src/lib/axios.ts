/**
 * Instancia global de Axios configurada para comunicarse con el backend.
 * - BaseURL apuntando al VITE_API_URL del .env
 * - Interceptor de request: adjunta el JWT automáticamente si existe en localStorage.
 * - Interceptor de response: redirige a /login si el servidor retorna 401.
 */
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15_000,
});

// ── Request interceptor: adjunta token JWT si está disponible ──────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('inv_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ── Response interceptor: manejo centralizado de 401 ─────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expirado o inválido → limpiar sesión y redirigir
      localStorage.removeItem('inv_token');
      localStorage.removeItem('inv_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

export default api;
