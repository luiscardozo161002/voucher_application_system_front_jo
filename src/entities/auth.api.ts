import { apiClient } from '@/shared/api/client';
import type { Role } from '@/shared/types/api';

export interface LoginResponse {
  token: string;
  tokenType: string;
  expiresIn: number;
  user: { id: string; username: string; displayName: string; roles: Role[] };
}

export interface MeResponse {
  id: string;
  username: string;
  displayName: string;
  roles: Role[];
  active: boolean;
}

export const authApi = {
  login: (username: string, password: string) =>
    apiClient<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  refresh: () =>
    apiClient<LoginResponse>('/auth/refresh', { method: 'POST' }),

  logout: () =>
    apiClient<void>('/auth/logout', { method: 'POST' }),

  me: () =>
    apiClient<MeResponse>('/auth/me'),

  changePassword: (currentPassword: string, newPassword: string) =>
    apiClient<void>('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
};
