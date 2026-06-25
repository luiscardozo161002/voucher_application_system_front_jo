import { apiClient } from '@/shared/api/client';
import type { PageResult, Role } from '@/shared/types/api';

export interface AppUser {
  id: string; username: string; displayName: string; phone: string | null;
  roles: Role[]; active: boolean; requiresPasswordReset: boolean; createdAt: string;
}

export const userApi = {
  list: (page = 0, size = 20) =>
    apiClient<PageResult<AppUser>>(`/users?page=${page}&size=${size}`),
  getById: (id: string) => apiClient<AppUser>(`/users/${id}`),
  create: (data: { username: string; password: string; displayName: string; phone?: string; roles: Role[] }) =>
    apiClient<AppUser>('/users', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: { displayName?: string; phone?: string; roles?: Role[]; active?: boolean }) =>
    apiClient<AppUser>(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
};
