import { env } from '@/shared/config/env';

// ---------------------------------------------------------------------------
// Tipos
// ---------------------------------------------------------------------------

type ApiErrorBody = {
  error?: string;
  details?: unknown;
};

// ---------------------------------------------------------------------------
// ApiError
// ---------------------------------------------------------------------------

export class ApiError extends Error {
  readonly status: number;
  readonly details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name    = 'ApiError';
    this.status  = status;
    this.details = details;
  }
}

// ---------------------------------------------------------------------------
// Gestión del access token en memoria
// ---------------------------------------------------------------------------

let accessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

// ---------------------------------------------------------------------------
// Refresh automático
// ---------------------------------------------------------------------------

async function attemptRefresh(): Promise<string | null> {
  try {
    const response = await fetch(`${env.apiBaseUrl}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });

    if (!response.ok) return null;

    const body = await response.json();
    const token = body?.data?.token as string | undefined;

    if (token) {
      setAccessToken(token);
      return token;
    }

    return null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Cliente HTTP principal
// ---------------------------------------------------------------------------

export async function apiClient<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  const request: RequestInit = {
    ...options,
    credentials: 'include',
    headers,
  };

  const response = await fetch(`${env.apiBaseUrl}${path}`, request);

  // Token expirado: intentar refresh una sola vez y reintentar
  if (response.status === 401 && !path.includes('/auth/login')) {
    if (!refreshPromise) {
      refreshPromise = attemptRefresh().finally(() => {
        refreshPromise = null;
      });
    }

    const newToken = await refreshPromise;

    if (newToken) {
      headers['Authorization'] = `Bearer ${newToken}`;
      const retry = await fetch(`${env.apiBaseUrl}${path}`, {
        ...options,
        credentials: 'include',
        headers,
      });
      return parseResponse<T>(retry);
    }

    // Refresh falló → limpiar sesión y redirigir
    setAccessToken(null);
    window.dispatchEvent(new Event('auth:session-expired'));
    throw new ApiError('Sesión expirada. Inicia sesión nuevamente.', 401);
  }

  return parseResponse<T>(response);
}

// ---------------------------------------------------------------------------
// Parseo de respuesta
// ---------------------------------------------------------------------------

async function parseResponse<T>(response: Response): Promise<T> {
  const body = await response.json().catch(() => null);

  if (!response.ok) {
    const errorBody = body as ApiErrorBody | null;
    throw new ApiError(
      errorBody?.error ?? 'Error inesperado',
      response.status,
      errorBody?.details,
    );
  }

  return (body?.data ?? body) as T;
}
