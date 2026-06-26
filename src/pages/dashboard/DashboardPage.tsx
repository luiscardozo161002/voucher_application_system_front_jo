import { useAuthStore } from '@/entities/auth.store';

export function DashboardPage() {
  const user = useAuthStore(s => s.user);
  return (
    <div>
      <h1 className="text-lg font-semibold text-gray-900">
        Bienvenido, {user?.displayName}
      </h1>
      <p className="mt-1 text-sm text-gray-500">
        Selecciona una opción del menú para comenzar.
      </p>    </div>
    </PageTransition>
  );
}
