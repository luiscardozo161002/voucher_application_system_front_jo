import { useQuery } from '@tanstack/react-query';
import { workerApi } from '@/entities/worker.api';

export function useAllWorkers() {
  return useQuery({
    queryKey: ['workers-all'],
    queryFn: () => workerApi.search({ active: true, size: 500 }),
    staleTime: 1000 * 60 * 5,
  });
}
