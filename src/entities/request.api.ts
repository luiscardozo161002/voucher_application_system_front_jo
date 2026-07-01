import { apiClient, getAccessToken } from '@/shared/api/client';
import { ENDPOINTS } from '@/shared/api/endpoints';
import { env } from '@/shared/config/env';
import { buildParams } from '@/shared/api/params';
import type { PageResult, RequestStatus } from '@/shared/types/api';

export interface RequestItem {
  id: string;
  workerId: string | null;
  description: string;
  quantity: number | null;
  unit: string | null;
  unitCost: number | null;
  total: number;
  position: number;
}

export interface Request {
  id: string;
  folio: number | null;
  folioFormatted: string | null;
  status: RequestStatus;
  supplierId: string;
  solicitanteId: string | null;
  destination: string;
  authorizer: string | null;
  createdBy: string;
  items: RequestItem[];
  createdAt: string;
  issuedAt: string | null;
  cancelledAt: string | null;
  cancellationReason: string | null;
}

export interface RequestSearchParams {
  q?: string;
  folio?: string;
  supplierId?: string;
  workerId?: string;
  status?: RequestStatus;
  from?: string;
  to?: string;
  createdBy?: string;
  page?: number;
  size?: number;
  excludeCancelled?: boolean;
}

export interface CreateRequestInput {
  supplierId: string;
  solicitanteId?: string;
  destination: string;
  authorizer?: string;
  items: AddItemInput[];
}

export interface UpdateRequestInput {
  supplierId?: string;
  destination?: string;
  authorizer?: string;
}

export interface AddItemInput {
  workerId?: string;
  description: string;
  quantity?: number;
  unit?: string;
  unitCost?: number;
}

export const requestApi = {
  search(params: RequestSearchParams = {}): Promise<PageResult<Request>> {
    const query = buildParams({
      q:                params.q,
      folio:            params.folio,
      supplierId:       params.supplierId,
      workerId:         params.workerId,
      status:           params.status,
      from:             params.from,
      to:               params.to,
      createdBy:        params.createdBy,
      page:             params.page ?? 0,
      size:             params.size ?? 10,
      excludeCancelled: params.excludeCancelled,
    });
    return apiClient(`${ENDPOINTS.requests.list}?${query}`);
  },

  getById(id: string): Promise<Request> {
    return apiClient(ENDPOINTS.requests.byId(id));
  },

  create(input: CreateRequestInput): Promise<Request> {
    return apiClient(ENDPOINTS.requests.list, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  update(id: string, input: UpdateRequestInput): Promise<Request> {
    return apiClient(ENDPOINTS.requests.byId(id), {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
  },

  addItem(id: string, input: AddItemInput): Promise<Request> {
    return apiClient(ENDPOINTS.requests.items(id), {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  updateItem(id: string, itemId: string, input: AddItemInput): Promise<Request> {
    return apiClient(ENDPOINTS.requests.updateItem(id, itemId), {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
  },

  removeItem(id: string, itemId: string): Promise<Request> {
    return apiClient(ENDPOINTS.requests.removeItem(id, itemId), {
      method: 'DELETE',
    });
  },

  stats(): Promise<{ borradores: number; emitidas: number; canceladas: number; recent: Request[] }> {
    return apiClient(ENDPOINTS.requests.stats);
  },

  issue(id: string): Promise<Request> {
    return apiClient(ENDPOINTS.requests.issue(id), { method: 'POST' });
  },

  cancel(id: string, reason: string): Promise<Request> {
    return apiClient(ENDPOINTS.requests.cancel(id), {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  },

  restore(id: string): Promise<Request> {
    return apiClient(ENDPOINTS.requests.restore(id), { method: 'POST' });
  },

  deletePermanently(id: string): Promise<void> {
    return apiClient(ENDPOINTS.requests.delete(id), { method: 'DELETE' });
  },

  deleteTrashAll(): Promise<void> {
    return apiClient(ENDPOINTS.requests.deleteTrashAll, { method: 'DELETE' });
  },

  async downloadPdf(id: string): Promise<Blob> {
    const token = getAccessToken();

    const response = await fetch(`${env.apiBaseUrl}${ENDPOINTS.requests.pdf(id)}`, {
      credentials: 'include',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });

    if (!response.ok) {
      throw new Error('Error al descargar el PDF');
    }

    return response.blob();
  },
};