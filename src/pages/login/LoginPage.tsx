import { motion } from 'framer-motion';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/entities/auth.store';
import { LoginForm } from '@/features/auth/login/LoginForm';
import Logo from '/logo.png';

export function LoginPage() {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);

  if (isAuthenticated) return <Navigate to="/app/dashboard" replace />;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <motion.div
        className="w-full max-w-md rounded-sm p-8"
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <div className="mb-6 text-center">
          <motion.img
            src={Logo}
            alt="Logo"
            className="mx-auto mt-4 h-38 w-38"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1, duration: 0.3 }}
          />
          <h1 className="text-xl font-semibold text-gray-900 mt-4">Sistema de Solicitudes</h1>
          <p className="mt-1 text-sm text-gray-500">Juárez de Oriente S.A. de C.V.</p>
        </div>
        <LoginForm />
        <div className="mt-2 text-center">
          <span className="text-xs text-gray-500">© {new Date().getFullYear()} Juárez de Oriente S.A. de C.V. Todos los derechos reservados.</span>
        </div>
      </motion.div>
    </div>
  );
}
