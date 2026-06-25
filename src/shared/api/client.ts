import { env } from '@/shared/config/env';

type ApiErrorBody = { error?: string; details?: unknown };

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

let accessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

async function doRefresh(): Promise<string | null> {
  try {
    const res = await fetch(`${env.apiBaseUrl}/auth/refresh`, {
      method: 'POST',
      credentials: 'include', // envía la cookie HttpOnly automáticamente
    });
    if (!res.ok) return null;
    const body = await res.json();
    const token: string = body?.data?.token;
    if (token) setAccessToken(token);
    return token ?? null;
  } catch {
    return null;
  }
}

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

  const res = await fetch(`${env.apiBaseUrl}${path}`, {
    ...options,
    credentials: 'include',
    headers,
  });

  // Token expirado → intentar refresh una sola vez
  if (res.status === 401 && path !== '/auth/login') {
    if (!refreshPromise) {
      refreshPromise = doRefresh().finally(() => { refreshPromise = null; });
    }
    const newToken = await refreshPromise;

    if (newToken) {
      headers['Authorization'] = `Bearer ${newToken}`;
      const retry = await fetch(`${env.apiBaseUrl}${path}`, {
        ...options,
        credentials: 'include',
        headers,
      });
      return handleResponse<T>(retry);
    }

    // Refresh falló → limpiar sesión
    setAccessToken(null);
    window.dispatchEvent(new Event('auth:session-expired'));
    throw new ApiError('Sesión expirada. Inicia sesión nuevamente.', 401);
  }

  return handleResponse<T>(res);
}

async function handleResponse<T>(res: Response): Promise<T> {
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const err = body as ApiErrorBody | null;
    throw new ApiError(
      err?.error ?? 'Error inesperado',
      res.status,
      err?.details,
    );
  }
  return (body?.data ?? body) as T;
}
