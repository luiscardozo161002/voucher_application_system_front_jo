import { apiClient } from '@/shared/api/client';
import type { PageResult } from '@/shared/types/api';

export interface AuditEvent {
  id: number; actorId: string | null; action: string;
  entityType: string; entityId: string | null;
  changes: string | null; ipAddress: string | null; occurredAt: string;
}

export const auditApi = {
  search: (params: { actorId?: string; action?: string; entityType?: string; from?: string; to?: string; page?: number; size?: number } = {}) => {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => { if (v !== undefined) sp.set(k, String(v)); });
    if (!sp.has('page')) sp.set('page', '0');
    if (!sp.has('size')) sp.set('size', '50');
    return apiClient<PageResult<AuditEvent>>(`/audit-events?${sp}`);
  },
};
