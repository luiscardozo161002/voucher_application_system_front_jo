import { useState } from 'react';
import { LogOut, User, KeyRound } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { useAuthStore } from '@/entities/auth.store';
import { authApi } from '@/entities/auth.api';
import { useNavigate } from 'react-router-dom';
import { Dialog } from '@/shared/ui/dialog/Dialog';
import { Input } from '@/shared/ui/input/Input';
import { Button } from '@/shared/ui/button/Button';
import { ApiError } from '@/shared/api/client';

const schema = z.object({
  currentPassword: z.string().min(1, 'La contraseña actual es obligatoria'),
  newPassword: z.string().min(8, 'Mínimo 8 caracteres'),
  confirmPassword: z.string().min(1, 'Confirma la nueva contraseña'),
}).refine(d => d.newPassword === d.confirmPassword, {
  message: 'Las contraseñas no coinciden',
  path: ['confirmPassword'],
});
type PasswordForm = z.infer<typeof schema>;

export function Header() {
  const { user, clearSession } = useAuthStore();
  const navigate = useNavigate();
  const [pwOpen, setPwOpen] = useState(false);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<PasswordForm>({ resolver: zodResolver(schema) });

  async function handleLogout() {
    try { await authApi.logout(); } finally {
      clearSession();
      navigate('/login');
      toast.success('Sesión cerrada');
    }
  }

  async function onChangePassword(values: PasswordForm) {
    try {
      await authApi.changePassword(values.currentPassword, values.newPassword);
      toast.success('Contraseña actualizada. Inicia sesión nuevamente.');
      clearSession();
      navigate('/login');
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : 'Error al cambiar contraseña');
    }
  }

  return (
    <div className="flex items-center gap-2 ml-auto">
      <div className="hidden sm:flex items-center gap-1.5 text-sm text-black-500 border p-2 rounded-md border-gray-400 bg-gray-100 hover:bg-gray-200 shadow-xl">
        <User className="h-4 w-4" />
        <span className="font-medium">{user?.displayName ?? user?.username}</span>
        <span className="hidden text-xs text-gray-400">{user?.roles[0]}</span>
      </div>

      <button
        type="button"
        onClick={() => { reset(); setPwOpen(true); }}
        className="flex items-center gap-1.5 px-2.5 py-2.5 text-sm text-black-500 border border-gray-400 bg-gray-100 hover:bg-gray-200 rounded-l-4xl shadow-xl"
        title="Cambiar contraseña"
      >
        <KeyRound className="h-4 w-4" />
        <span className="hidden sm:inline">Cambiar contraseña</span>
      </button>

      <button
        type="button"
        onClick={handleLogout}
        className="flex items-center gap-1.5 px-2.5 py-2.5 text-sm text-500 border border-gray-400 bg-gray-100 hover:bg-gray-200 rounded-r-4xl shadow-xl"
        title="Cerrar sesión"
      >
        <LogOut className="h-4 w-4" />
        <span className="hidden sm:inline">Salir</span>
      </button>

      <Dialog open={pwOpen} onClose={() => setPwOpen(false)} title="Cambiar contraseña">
        <form onSubmit={handleSubmit(onChangePassword)} className="space-y-4">
          <Input
            label="Contraseña actual"
            type="password"
            {...register('currentPassword')}
            error={errors.currentPassword?.message}
          />
          <Input
            label="Nueva contraseña"
            type="password"
            {...register('newPassword')}
            error={errors.newPassword?.message}
          />
          <Input
            label="Confirmar nueva contraseña"
            type="password"
            {...register('confirmPassword')}
            error={errors.confirmPassword?.message}
          />
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="secondary" onClick={() => setPwOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Cambiar contraseña
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
