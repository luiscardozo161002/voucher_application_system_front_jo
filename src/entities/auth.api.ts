import { apiClient } from '@/shared/api/client';
import { ENDPOINTS } from '@/shared/api/endpoints';
import type { Role } from '@/shared/types/api';

export interface LoginResponse {
  token: string;
  tokenType: string;
  expiresIn: number;
  user: AuthUser;
}

export interface AuthUser {
  id: string;
  username: string;
  displayName: string;
  roles: Role[];
}

export const authApi = {
  login(username: string, password: string): Promise<LoginResponse> {
    return apiClient(ENDPOINTS.auth.login, {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  refresh(): Promise<LoginResponse> {
    return apiClient(ENDPOINTS.auth.refresh, { method: 'POST' });
  },

  logout(): Promise<void> {
    return apiClient(ENDPOINTS.auth.logout, { method: 'POST' });
  },

  changePassword(currentPassword: string, newPassword: string): Promise<void> {
    return apiClient(ENDPOINTS.auth.changePassword, {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },
};
