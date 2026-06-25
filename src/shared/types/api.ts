export interface PageResult<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export type Role = 'ADMIN' | 'CAPTURISTA' | 'AUTORIZADOR' | 'AUDITOR';

export type RequestStatus = 'BORRADOR' | 'EMITIDA' | 'CANCELADA';

export type WorkerType = 'SOCIO' | 'EVENTUAL';
