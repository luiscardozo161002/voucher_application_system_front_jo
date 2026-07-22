import { create } from 'zustand';
import { setAccessToken } from '@/shared/api/client';
import type { Role } from '@/shared/types/api';

export interface AuthUser {
  id: string;
  username: string;
  displayName: string;
  roles: Role[];
}

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  setSession: (token: string, user: AuthUser) => void;
  clearSession: () => void;
  hasRole: (...roles: Role[]) => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,

  setSession(token, user) {
    setAccessToken(token);
    set({ user, isAuthenticated: true });
  },

  clearSession() {
    setAccessToken(null);
    set({ user: null, isAuthenticated: false });
  },

  hasRole(...roles) {
    const user = get().user;
    if (!user) return false;
    const roleSet = new Set(user.roles);
    return roles.some(r => roleSet.has(r));
  },
}));
