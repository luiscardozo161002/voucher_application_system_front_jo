import { apiClient } from '@/shared/api/client';
import { ENDPOINTS } from '@/shared/api/endpoints';
import { buildParams } from '@/shared/api/params';
import type { PageResult } from '@/shared/types/api';

export interface Supplier {
  id: string;
  code: string;
  name: string;
  phone: string | null;
  active: boolean;
  createdAt: string;
}

export interface SupplierSearchParams {
  q?: string;
  active?: boolean;
  page?: number;
  size?: number;
}

export interface CreateSupplierInput {
  code: string;
  name: string;
  phone?: string;
}

export interface UpdateSupplierInput {
  name?: string;
  phone?: string;
  active?: boolean;
}

export const supplierApi = {
  search(params: SupplierSearchParams = {}): Promise<PageResult<Supplier>> {
    const query = buildParams({
      q:      params.q,
      active: params.active,
      page:   params.page ?? 0,
      size:   params.size ?? 10,
    });
    return apiClient(`${ENDPOINTS.suppliers.list}?${query}`);
  },

  getById(id: string): Promise<Supplier> {
    return apiClient(ENDPOINTS.suppliers.byId(id));
  },

  create(input: CreateSupplierInput): Promise<Supplier> {
    return apiClient(ENDPOINTS.suppliers.list, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  update(id: string, input: UpdateSupplierInput): Promise<Supplier> {
    return apiClient(ENDPOINTS.suppliers.byId(id), {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
  },

  delete(id: string): Promise<void> {
    return apiClient(ENDPOINTS.suppliers.byId(id), { method: 'DELETE' });
  },
};