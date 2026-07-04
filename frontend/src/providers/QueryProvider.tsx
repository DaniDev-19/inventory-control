/**
 * QueryClientProvider centralizado para React Query.
 * Configuración sensata para un sistema de inventario interno:
 * - staleTime: 30s (datos de catálogo no cambian muy seguido)
 * - retry: 1 (un solo reintento en caso de error de red)
 * - refetchOnWindowFocus: false (evitar re-fetches intrusivos)
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});

export default function ReactQueryProvider({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
