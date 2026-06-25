import { apiClient } from '@/shared/api/client';
import type { PageResult, WorkerType } from '@/shared/types/api';

export interface Worker {
  id: string; companyCode: string | null; employeeNumber: string | null;
  name: string; phone: string | null; workerType: WorkerType;
  active: boolean; createdAt: string;
}

export const workerApi = {
  search: (params: { q?: string; active?: boolean; page?: number; size?: number } = {}) => {
    const sp = new URLSearchParams();
    if (params.q) sp.set('q', params.q);
    if (params.active !== undefined) sp.set('active', String(params.active));
    sp.set('page', String(params.page ?? 0));
    sp.set('size', String(params.size ?? 20));
    return apiClient<PageResult<Worker>>(`/workers?${sp}`);
  },
  getById: (id: string) => apiClient<Worker>(`/workers/${id}`),
  create: (data: { companyCode?: string; employeeNumber?: string; name: string; phone?: string; workerType: WorkerType }) =>
    apiClient<Worker>('/workers', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Partial<Worker>) =>
    apiClient<Worker>(`/workers/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
};
