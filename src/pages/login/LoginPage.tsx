import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/entities/auth.store';
import { LoginForm } from '@/features/auth/login/LoginForm';
import Logo from '/logo_login.png';

export function LoginPage() {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);

  if (isAuthenticated) return <Navigate to="/app/dashboard" replace />;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-sm rounded-sm border p-8">
        <div className="mb-6 text-center">
          <h1 className="text-xl font-semibold text-gray-900">Sistema de Solicitudes</h1>
          <p className="mt-1 text-sm text-gray-500">Sociedad Cooperativa de Producción de Servicios Juárez SCL.</p>
          <img src={Logo} alt="Logo" className="mx-auto mt-4 h-38 w-28" />
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
