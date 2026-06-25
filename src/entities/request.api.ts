import { apiClient } from '@/shared/api/client';
import type { PageResult, RequestStatus } from '@/shared/types/api';

export interface RequestItem {
  id: string; workerId: string | null; description: string;
  quantity: number | null; unit: string | null;
  unitCost: number | null; total: number; position: number;
}

export interface Request {
  id: string; folio: number | null; folioFormatted: string | null;
  status: RequestStatus; supplierId: string; destination: string;
  authorizer: string | null; createdBy: string;
  items: RequestItem[]; createdAt: string; issuedAt: string | null;
  cancelledAt: string | null; cancellationReason: string | null;
}

export interface RequestSearchParams {
  folio?: string; supplierId?: string; workerId?: string;
  status?: RequestStatus; from?: string; to?: string;
  createdBy?: string; page?: number; size?: number;
}

export const requestApi = {
  search: (params: RequestSearchParams = {}) => {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => { if (v !== undefined) sp.set(k, String(v)); });
    if (!sp.has('page')) sp.set('page', '0');
    if (!sp.has('size')) sp.set('size', '20');
    return apiClient<PageResult<Request>>(`/requests?${sp}`);
  },
  getById: (id: string) => apiClient<Request>(`/requests/${id}`),
  create: (data: { supplierId: string; destination: string; authorizer?: string }) =>
    apiClient<Request>('/requests', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: { supplierId?: string; destination?: string; authorizer?: string }) =>
    apiClient<Request>(`/requests/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  addItem: (id: string, item: { workerId?: string; description: string; quantity?: number; unit?: string; unitCost?: number }) =>
    apiClient<Request>(`/requests/${id}/items`, { method: 'POST', body: JSON.stringify(item) }),
  removeItem: (id: string, itemId: string) =>
    apiClient<Request>(`/requests/${id}/items/${itemId}`, { method: 'DELETE' }),
  issue: (id: string) =>
    apiClient<Request>(`/requests/${id}/issue`, { method: 'POST' }),
  cancel: (id: string, reason: string) =>
    apiClient<Request>(`/requests/${id}/cancel`, { method: 'POST', body: JSON.stringify({ reason }) }),
  downloadPdf: async (id: string): Promise<Blob> => {
    const res = await fetch(`/api/v1/requests/${id}/pdf`, {
      credentials: 'include',
      headers: { Authorization: `Bearer ${(await import('@/shared/api/client')).getAccessToken() ?? ''}` },
    });
    if (!res.ok) throw new Error('Error al descargar PDF');
    return res.blob();
  },
};
