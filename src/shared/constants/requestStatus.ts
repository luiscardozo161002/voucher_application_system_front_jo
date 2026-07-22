import type { RequestStatus } from '@/shared/types/api';

export const REQUEST_STATUS_LABEL: Record<RequestStatus, string> = {
  EMITIDA:   'Emitida',
  CANCELADA: 'Eliminada',
};

export const REQUEST_STATUS_VARIANT: Record<RequestStatus, 'default' | 'success' | 'danger'> = {
  EMITIDA:   'success',
  CANCELADA: 'danger',
};
