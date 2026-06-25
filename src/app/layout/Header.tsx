import { LogOut, User } from 'lucide-react';
import { useAuthStore } from '@/entities/auth.store';
import { authApi } from '@/entities/auth.api';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export function Header() {
  const { user, clearSession } = useAuthStore();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await authApi.logout();
    } finally {
      clearSession();
      navigate('/login');
      toast.success('Sesión cerrada');
    }
  }

  return (
    <header className="flex h-14 items-center justify-between border-b border-gray-200 bg-white px-6">
      <div />
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-sm text-gray-700">
          <User className="h-4 w-4 text-gray-400" />
          <span className="font-medium">{user?.displayName ?? user?.username}</span>
          <span className="text-xs text-gray-400">
            {user?.roles[0]}
          </span>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100"
        >
          <LogOut className="h-4 w-4" />
          Salir
        </button>
      </div>
    </header>
  );
}
