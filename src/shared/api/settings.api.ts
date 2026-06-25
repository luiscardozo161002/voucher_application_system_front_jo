import { apiClient } from './client';

export interface AppSettings {
  companyName: string;
  authorizers: string[];
}

export const settingsApi = {
  get: () => apiClient<AppSettings>('/settings'),
};
