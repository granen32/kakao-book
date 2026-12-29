import { QueryClient } from '@tanstack/react-query';
import { HttpError } from '@/core/api/http';

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30000,
        gcTime: 300000,
        refetchOnWindowFocus: false,
        retry: (count, error) => count < 1 && !(error instanceof HttpError && error.status < 500),
      },
      mutations: { retry: false },
    },
  });
}
