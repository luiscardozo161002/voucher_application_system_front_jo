import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/entities/auth.store';
import type { Role } from '@/shared/types/api';
import type { ReactNode } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
  roles?: Role[];
}

export function ProtectedRoute({ children, roles }: ProtectedRouteProps) {
  const { isAuthenticated, hasRole } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !hasRole(...roles)) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-sm text-gray-500">No tienes permiso para ver esta página.</p>
      </div>
    );
  }

  return <>{children}</>;
}
