/** Nombres de rol tal como los devuelve el backend (sin prefijo ROLE_). */
export const ROLES = {
  ADMIN:       'ADMIN',
  CAPTURISTA:  'CAPTURISTA',
  AUDITOR:     'AUDITOR',
  AUTORIZADOR: 'AUTORIZADOR',
} as const;

export type AppRole = (typeof ROLES)[keyof typeof ROLES];
