import { apiClient } from '@/shared/api/client';
import { ENDPOINTS } from '@/shared/api/endpoints';
import { buildParams } from '@/shared/api/params';
import type { PageResult } from '@/shared/types/api';

export interface AuditEvent {
  id: number;
  actorId: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  changes: string | null;
  ipAddress: string | null;
  occurredAt: string;
}

export interface AuditSearchParams {
  actorId?: string;
  action?: string;
  entityType?: string;
  from?: string;
  to?: string;
  page?: number;
  size?: number;
}

export const auditApi = {
  search(params: AuditSearchParams = {}): Promise<PageResult<AuditEvent>> {
    const query = buildParams({
      actorId:    params.actorId,
      action:     params.action,
      entityType: params.entityType,
      from:       params.from,
      to:         params.to,
      page:       params.page ?? 0,
      size:       params.size ?? 50,
    });
    return apiClient(`${ENDPOINTS.audit.events}?${query}`);
  },
};