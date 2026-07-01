import { apiClient } from '@/shared/api/client';
import { ENDPOINTS } from '@/shared/api/endpoints';
import { buildParams } from '@/shared/api/params';
import type { PageResult, Role } from '@/shared/types/api';

export interface AppUser {
  id: string;
  username: string;
  displayName: string;
  phone: string | null;
  roles: Role[];
  active: boolean;
  requiresPasswordReset: boolean;
  createdAt: string;
}

export interface CreateUserInput {
  username: string;
  password: string;
  displayName: string;
  phone?: string;
  roles: Role[];
}

export interface UpdateUserInput {
  displayName?: string;
  phone?: string;
  roles?: Role[];
  active?: boolean;
}

export const userApi = {
  list(page = 0, size = 10): Promise<PageResult<AppUser>> {
    const query = buildParams({ page, size });
    return apiClient(`${ENDPOINTS.users.list}?${query}`);
  },

  getById(id: string): Promise<AppUser> {
    return apiClient(ENDPOINTS.users.byId(id));
  },

  create(input: CreateUserInput): Promise<AppUser> {
    return apiClient(ENDPOINTS.users.list, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  update(id: string, input: UpdateUserInput): Promise<AppUser> {
    return apiClient(ENDPOINTS.users.byId(id), {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
  },

  delete(id: string): Promise<void> {
    return apiClient(ENDPOINTS.users.byId(id), { method: 'DELETE' });
  },
};