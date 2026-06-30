import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { authApi } from '@/entities/auth.api';
import { useAuthStore } from '@/entities/auth.store';
import { Skeleton } from '@/shared/ui/skeleton/Skeleton';

interface SessionGuardProps {
  children: ReactNode;
}

/**
 * Al montar, intenta restaurar la sesión usando el refresh token
 * de la cookie HttpOnly. Si lo logra, el usuario sigue autenticado
 * aunque haya recargado la página.
 */
export function SessionGuard({ children }: SessionGuardProps) {
  const [checking, setChecking] = useState(true);
  const setSession = useAuthStore(s => s.setSession);

  useEffect(() => {
    authApi
      .refresh()
      .then(res => {
        setSession(res.token, res.user);
      })
      .catch(() => {
        // Sin sesión activa — el usuario verá el login
      })
      .finally(() => {
        setChecking(false);
      });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="space-y-3 w-64">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
