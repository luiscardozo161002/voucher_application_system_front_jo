import { PageTransition } from '@/shared/ui/motion/PageTransition';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { userApi, type AppUser } from '@/entities/user.api';
import { useAuthStore } from '@/entities/auth.store';
import { Button } from '@/shared/ui/button/Button';
import { Input } from '@/shared/ui/input/Input';
import { FormField } from '@/shared/ui/form';
import { Badge } from '@/shared/ui/badge/Badge';
import { Dialog } from '@/shared/ui/dialog/Dialog';
import { TableSkeleton } from '@/shared/ui/skeleton/Skeleton';
import { ApiError } from '@/shared/api/client';
import type { Role } from '@/shared/types/api';
import { i18n } from '@/shared/i18n';

const ROLES: Role[] = ['ADMIN', 'CAPTURISTA', 'AUTORIZADOR', 'AUDITOR'];

const createSchema = z.object({
  username: z.string().min(1, 'Requerido'),
  password: z.string().min(8, i18n.users.minPassword),
  displayName: z.string().min(1, 'Requerido'),
  phone: z.string().optional(),
  roles: z.array(z.enum(['ADMIN', 'CAPTURISTA', 'AUTORIZADOR', 'AUDITOR'])).min(1, 'Selecciona al menos un rol'),
});
type CreateForm = z.infer<typeof createSchema>;

export function UsersPage() {
  const qc = useQueryClient();
  const currentUserId = useAuthStore(s => s.user?.id);
  const [page] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AppUser | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AppUser | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['users', page],
    queryFn: () => userApi.list(page, 20),
  });

  const { register, handleSubmit, reset, watch, setValue, formState: { errors, isSubmitting } } = useForm<CreateForm>({
    resolver: zodResolver(createSchema),
    defaultValues: { roles: ['CAPTURISTA'] },
  });

  const selectedRoles = watch('roles');

  const createMutation = useMutation({
    mutationFn: userApi.create,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); toast.success('Usuario creado'); closeDialog(); },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof userApi.update>[1] }) => userApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); toast.success('Usuario actualizado'); closeDialog(); },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => userApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); toast.success('Usuario eliminado'); setDeleteTarget(null); },
    onError: (e) => { toast.error(e instanceof ApiError ? e.message : 'Error'); setDeleteTarget(null); },
  });

  function openCreate() { reset({ username: '', password: '', displayName: '', phone: '', roles: ['CAPTURISTA'] }); setEditing(null); setDialogOpen(true); }
  function openEdit(u: AppUser) {
    reset({ username: u.username, password: 'placeholder', displayName: u.displayName, phone: u.phone ?? '', roles: u.roles });
    setEditing(u); setDialogOpen(true);
  }
  function closeDialog() { setDialogOpen(false); setEditing(null); reset(); }

  function toggleRole(role: Role) {
    const current = selectedRoles ?? [];
    setValue('roles', current.includes(role) ? current.filter(r => r !== role) : [...current, role]);
  }

  async function onSubmit(values: CreateForm) {
    if (editing) {
      await updateMutation.mutateAsync({ id: editing.id, data: { displayName: values.displayName, phone: values.phone, roles: values.roles } });
    } else {
      await createMutation.mutateAsync(values);
    }
  }

  return (
    <PageTransition>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold text-gray-900">Usuarios</h1>
          <Button onClick={openCreate} size="sm"><Plus className="h-4 w-4" />Nuevo usuario</Button>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white">
          {isLoading ? (
            <div className="p-4"><TableSkeleton rows={4} cols={4} /></div>
          ) : (
            <table className="w-full text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs font-medium uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3 text-left">Usuario</th>
                  <th className="px-4 py-3 text-left">Nombre</th>
                  <th className="px-4 py-3 text-left">Roles</th>
                  <th className="px-4 py-3 text-left">Estado</th>
                  <th className="px-4 py-3 text-left">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data?.content.map(u => (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs text-gray-900">{u.username}</td>
                    <td className="px-4 py-3 text-gray-900">{u.displayName}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {u.roles.map(r => <Badge key={r} variant="info">{r}</Badge>)}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {u.id === currentUserId ? (
                        <Badge variant={u.active ? 'success' : 'default'}>{u.active ? 'Activo' : 'Inactivo'}</Badge>
                      ) : (
                        <button onClick={() => updateMutation.mutate({ id: u.id, data: { active: !u.active } })}>
                          <Badge variant={u.active ? 'success' : 'default'}>{u.active ? 'Activo' : 'Inactivo'}</Badge>
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(u)} className="text-gray-400 hover:text-gray-700 rounded-full p-1.5 border border-gray-400 bg-gray-100 hover:bg-gray-200 hover:shadow-xl">
                          <Pencil className="h-4 w-4" />
                        </button>
                        {u.id !== currentUserId && (
                          <button onClick={() => setDeleteTarget(u)} className="text-red-400 hover:text-red-700 rounded-full p-1.5 border border-red-300 bg-red-50 hover:bg-red-100 hover:shadow-xl">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <Dialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Eliminar usuario">
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              ¿Estás seguro de que deseas eliminar al usuario <span className="font-semibold text-gray-900">{deleteTarget?.displayName}</span> ({deleteTarget?.username})?
              Esta acción no se puede deshacer.
            </p>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setDeleteTarget(null)}>Cancelar</Button>
              <Button
                type="button"
                variant="danger"
                loading={deleteMutation.isPending}
                onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
              >
                Eliminar
              </Button>
            </div>
          </div>
        </Dialog>

        <Dialog open={dialogOpen} onClose={closeDialog} title={editing ? 'Editar usuario' : 'Nuevo usuario'}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {!editing && <Input label="Usuario" {...register('username')} error={errors.username?.message} />}
            {!editing && <Input label={i18n.users.password} type="password" {...register('password')} error={errors.password?.message} />}
            <Input label="Nombre completo" {...register('displayName')} error={errors.displayName?.message} />
            <Input label={i18n.users.phone} {...register('phone')} />
            <FormField label="Roles" error={errors.roles?.message}>
              <div className="flex flex-wrap gap-2">
                {ROLES.map(role => (
                  <button type="button" key={role} onClick={() => toggleRole(role)}
                    className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${selectedRoles?.includes(role) ? 'bg-gray-800 text-white border-gray-800' : 'bg-white text-gray-600 border-gray-300 hover:border-gray-500'}`}>
                    {role}
                  </button>
                ))}
              </div>
            </FormField>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={closeDialog}>Cancelar</Button>
              <Button type="submit" loading={isSubmitting}>{editing ? 'Guardar' : 'Crear'}</Button>
            </div>
          </form>
        </Dialog>    </div>
    </PageTransition>
  );
}
