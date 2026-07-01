import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { supplierApi } from '@/entities/supplier.api';
import type { UpdateSupplierInput } from '@/entities/supplier.api';
import { ApiError } from '@/shared/api/client';

const QK = 'suppliers';

export function useSuppliersQuery(
  search: string,
  activeFilter: 'all' | 'active' | 'inactive',
  page: number,
) {
  const active = activeFilter === 'all' ? undefined : activeFilter === 'active';
  return useQuery({
    queryKey: [QK, search, activeFilter, page],
    queryFn: () => supplierApi.search({ q: search || undefined, active, page, size: 10 }),
  });
}

export function useSuppliersAnyCheck() {
  return useQuery({
    queryKey: [`${QK}-any`],
    queryFn: () => supplierApi.search({ size: 1 }),
    staleTime: 30_000,
  });
}

export function useCreateSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: supplierApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QK] });
      toast.success('Proveedor creado');
    },
    onError: (e: unknown) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });
}

export function useUpdateSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateSupplierInput }) =>
      supplierApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QK] });
      toast.success('Proveedor actualizado');
    },
    onError: (e: unknown) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });
}

export function useToggleSupplierActive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      supplierApi.update(id, { active }),
    onSuccess: (_, { active }) => {
      qc.invalidateQueries({ queryKey: [QK] });
      toast.success(active ? 'Proveedor activado' : 'Proveedor desactivado');
    },
    onError: (e: unknown) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });
}

export function useDeleteSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => supplierApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QK] });
      toast.success('Proveedor eliminado');
    },
    onError: (e: unknown) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });
}
