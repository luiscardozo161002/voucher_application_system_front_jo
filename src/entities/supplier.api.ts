import { apiClient } from '@/shared/api/client';
import type { PageResult } from '@/shared/types/api';

export interface Supplier {
  id: string; code: string; name: string; phone: string | null;
  active: boolean; createdAt: string;
}

export interface SupplierSearchParams {
  q?: string; active?: boolean; page?: number; size?: number;
}

export const supplierApi = {
  search: (params: SupplierSearchParams = {}) => {
    const sp = new URLSearchParams();
    if (params.q)      sp.set('q', params.q);
    if (params.active !== undefined) sp.set('active', String(params.active));
    sp.set('page', String(params.page ?? 0));
    sp.set('size', String(params.size ?? 20));
    return apiClient<PageResult<Supplier>>(`/suppliers?${sp}`);
  },
  getById: (id: string) => apiClient<Supplier>(`/suppliers/${id}`),
  create: (data: { code: string; name: string; phone?: string }) =>
    apiClient<Supplier>('/suppliers', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: { name?: string; phone?: string; active?: boolean }) =>
    apiClient<Supplier>(`/suppliers/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
};
