import { apiClient } from '@/shared/api/client';
import { ENDPOINTS } from '@/shared/api/endpoints';
import { buildParams } from '@/shared/api/params';
import type { PageResult, WorkerType } from '@/shared/types/api';

export interface Worker {
  id: string;
  companyCode: string | null;
  employeeNumber: string | null;
  name: string;
  phone: string | null;
  workerType: WorkerType;
  active: boolean;
  createdAt: string;
}

export interface WorkerSearchParams {
  q?: string;
  active?: boolean;
  workerType?: WorkerType;
  page?: number;
  size?: number;
}

export interface CreateWorkerInput {
  companyCode?: string;
  employeeNumber?: string;
  name: string;
  phone?: string;
  workerType: WorkerType;
}

export interface UpdateWorkerInput {
  companyCode?: string;
  employeeNumber?: string;
  name?: string;
  phone?: string;
  workerType?: WorkerType;
  active?: boolean;
}

export const workerApi = {
  search(params: WorkerSearchParams = {}): Promise<PageResult<Worker>> {
    const query = buildParams({
      q:          params.q,
      active:     params.active,
      workerType: params.workerType,
      page:       params.page ?? 0,
      size:       params.size ?? 10,
    });
    return apiClient(`${ENDPOINTS.workers.list}?${query}`);
  },

  getById(id: string): Promise<Worker> {
    return apiClient(ENDPOINTS.workers.byId(id));
  },

  create(input: CreateWorkerInput): Promise<Worker> {
    return apiClient(ENDPOINTS.workers.list, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  update(id: string, input: UpdateWorkerInput): Promise<Worker> {
    return apiClient(ENDPOINTS.workers.byId(id), {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
  },

  delete(id: string): Promise<void> {
    return apiClient(ENDPOINTS.workers.byId(id), { method: 'DELETE' });
  },
};