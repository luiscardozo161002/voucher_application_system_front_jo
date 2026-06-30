import type { RequestStatus } from '@/shared/types/api';

export const REQUEST_STATUS_LABEL: Record<RequestStatus, string> = {
  BORRADOR:  'Borrador',
  EMITIDA:   'Emitida',
  CANCELADA: 'Eliminada',
};

export const REQUEST_STATUS_VARIANT: Record<RequestStatus, 'default' | 'success' | 'danger'> = {
  BORRADOR:  'default',
  EMITIDA:   'success',
  CANCELADA: 'danger',
};
