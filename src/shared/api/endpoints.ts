/**
 * Centraliza todas las rutas del API.
 * Ningún archivo de entidad debe construir URLs manualmente.
 */
export const ENDPOINTS = {
  auth: {
    login:          '/auth/login',
    logout:         '/auth/logout',
    refresh:        '/auth/refresh',
    me:             '/auth/me',
    changePassword: '/auth/change-password',
  },

  suppliers: {
    list:      '/suppliers',
    byId:      (id: string) => `/suppliers/${id}`,
  },

  workers: {
    list:      '/workers',
    byId:      (id: string) => `/workers/${id}`,
  },

  requests: {
    list:         '/requests',
    stats:        '/requests/stats',
    byId:         (id: string) => `/requests/${id}`,
    items:        (id: string) => `/requests/${id}/items`,
    updateItem:   (id: string, itemId: string) => `/requests/${id}/items/${itemId}`,
    removeItem:   (id: string, itemId: string) => `/requests/${id}/items/${itemId}`,
    issue:        (id: string) => `/requests/${id}/issue`,
    cancel:       (id: string) => `/requests/${id}/cancel`,
    restore:       (id: string) => `/requests/${id}/restore`,
    delete:        (id: string) => `/requests/${id}`,
    deleteTrashAll: '/requests/trash/all',
    pdf:          (id: string) => `/requests/${id}/pdf`,
    documents:    (id: string) => `/requests/${id}/documents`,
  },

  users: {
    list:  '/users',
    byId:  (id: string) => `/users/${id}`,
  },

  audit: {
    events: '/audit-events',
  },

  settings: '/settings',
} as const;
