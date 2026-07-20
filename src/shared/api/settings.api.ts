import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';

export interface AppSettings {
  companyName: string;
  companyAddress: string;
  companyCityLine: string;
  companyPostalCode: string;
  companyRfc: string;
  companyPhone: string;
  companyExtension: string;
  authorizers: string[];
}

export const settingsApi = {
  get(): Promise<AppSettings> {
    return apiClient(ENDPOINTS.settings);
  },
};