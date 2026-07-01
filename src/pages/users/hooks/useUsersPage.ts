import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { userApi } from '@/entities/user.api';
import type { UpdateUserInput, CreateUserInput } from '@/entities/user.api';
import { ApiError } from '@/shared/api/client';

const QK = 'users';

export function useUsersQuery(page = 0, size = 20) {
  return useQuery({
    queryKey: [QK, page],
    queryFn: () => userApi.list(page, size),
  });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateUserInput) => userApi.create(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QK] });
      toast.success('Usuario creado');
    },
    onError: (e: unknown) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });
}

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateUserInput }) =>
      userApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QK] });
      toast.success('Usuario actualizado');
    },
    onError: (e: unknown) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });
}

export function useToggleUserActive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      userApi.update(id, { active }),
    onSuccess: (_, { active }) => {
      qc.invalidateQueries({ queryKey: [QK] });
      toast.success(active ? 'Usuario activado' : 'Usuario desactivado');
    },
    onError: (e: unknown) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });
}

export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => userApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QK] });
      toast.success('Usuario eliminado');
    },
    onError: (e: unknown) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });
}
