import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { workerApi } from '@/entities/worker.api';
import type { UpdateWorkerInput, WorkerSearchParams } from '@/entities/worker.api';
import { ApiError } from '@/shared/api/client';

const QK = 'workers';

export function useWorkersQuery(params: WorkerSearchParams & { activeFilter: 'all' | 'active' | 'inactive' }) {
  const { activeFilter, ...rest } = params;
  const active = activeFilter === 'all' ? undefined : activeFilter === 'active';
  return useQuery({
    queryKey: [QK, params],
    queryFn: () => workerApi.search({ ...rest, active }),
  });
}

export function useWorkersAnyCheck() {
  return useQuery({
    queryKey: [`${QK}-any`],
    queryFn: () => workerApi.search({ size: 1 }),
    staleTime: 30_000,
  });
}

export function useCreateWorker() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: workerApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QK] });
      toast.success('Trabajador creado');
    },
    onError: (e: unknown) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });
}

export function useUpdateWorker() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateWorkerInput }) =>
      workerApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QK] });
      toast.success('Trabajador actualizado');
    },
    onError: (e: unknown) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });
}

export function useToggleWorkerActive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      workerApi.update(id, { active }),
    onSuccess: (_, { active }) => {
      qc.invalidateQueries({ queryKey: [QK] });
      toast.success(active ? 'Trabajador activado' : 'Trabajador desactivado');
    },
    onError: (e: unknown) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });
}

export function useDeleteWorker() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => workerApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QK] });
      toast.success('Trabajador eliminado');
    },
    onError: (e: unknown) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });
}
