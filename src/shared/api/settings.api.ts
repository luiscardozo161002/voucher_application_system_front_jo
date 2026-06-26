import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';

export interface AppSettings {
  companyName: string;
  authorizers: string[];
}

export const settingsApi = {
  get(): Promise<AppSettings> {
    return apiClient(ENDPOINTS.settings);
  },
};