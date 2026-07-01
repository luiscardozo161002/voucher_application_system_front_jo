import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus } from 'lucide-react';
import { PageTransition } from '@/shared/ui/motion/PageTransition';
import { DataTable, TablePagination, RowActions } from '@/shared/ui/table';
import type { Column } from '@/shared/ui/table';
import { PageHeader } from '@/shared/ui/page-header/PageHeader';
import { ActiveBadge } from '@/shared/ui/badge/ActiveBadge';
import { Badge } from '@/shared/ui/badge/Badge';
import { Button } from '@/shared/ui/button/Button';
import { Input } from '@/shared/ui/input/Input';
import { FormField } from '@/shared/ui/form';
import { Dialog, ConfirmDialog } from '@/shared/ui/dialog/Dialog';
import { useAuthStore } from '@/entities/auth.store';
import { type AppUser } from '@/entities/user.api';
import { i18n } from '@/shared/i18n';
import type { Role } from '@/shared/types/api';
import {
  useUsersQuery,
  useCreateUser,
  useUpdateUser,
  useToggleUserActive,
  useDeleteUser,
} from './hooks/useUsersPage';

const ROLES: Role[] = ['ADMIN', 'CAPTURISTA', 'AUTORIZADOR', 'AUDITOR'];

const createSchema = z.object({
  username:    z.string().min(1, 'Requerido'),
  password:    z.string().min(8, i18n.users.minPassword),
  displayName: z.string().min(1, 'Requerido'),
  phone:       z.string().optional(),
  roles:       z.array(z.enum(['ADMIN', 'CAPTURISTA', 'AUTORIZADOR', 'AUDITOR'])).min(1, 'Selecciona al menos un rol'),
});
type CreateForm = z.infer<typeof createSchema>;

export function UsersPage() {
  const currentUserId = useAuthStore(s => s.user?.id);
  const [page, setPage] = useState(0);
  const [formOpen, setFormOpen]       = useState(false);
  const [editing, setEditing]         = useState<AppUser | null>(null);
  const [toggleTarget, setToggleTarget] = useState<AppUser | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AppUser | null>(null);

  const { data, isLoading }  = useUsersQuery(page);
  const createMutation       = useCreateUser();
  const updateMutation       = useUpdateUser();
  const toggleMutation       = useToggleUserActive();
  const deleteMutation       = useDeleteUser();

  const { register, handleSubmit, reset, watch, setValue, formState: { errors, isSubmitting } } =
    useForm<CreateForm>({
      resolver: zodResolver(createSchema),
      defaultValues: { roles: ['CAPTURISTA'] },
    });

  const selectedRoles = watch('roles');

  function openCreate() {
    reset({ username: '', password: '', displayName: '', phone: '', roles: ['CAPTURISTA'] });
    setEditing(null);
    setFormOpen(true);
  }
  function openEdit(u: AppUser) {
    reset({ username: u.username, password: 'placeholder', displayName: u.displayName, phone: u.phone ?? '', roles: u.roles });
    setEditing(u);
    setFormOpen(true);
  }
  function closeForm() { setFormOpen(false); setEditing(null); reset(); }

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
    closeForm();
  }

  const columns: Column<AppUser>[] = [
    {
      key: 'username',
      header: 'Usuario',
      cellClass: 'font-mono text-xs text-gray-900',
      render: u => u.username,
    },
    {
      key: 'displayName',
      header: 'Nombre',
      cellClass: 'text-gray-900',
      render: u => u.displayName,
    },
    {
      key: 'roles',
      header: 'Roles',
      render: u => (
        <div className="flex flex-wrap gap-1">
          {u.roles.map(r => <Badge key={r} variant="info">{r}</Badge>)}
        </div>
      ),
    },
    {
      key: 'active',
      header: 'Estado',
      render: u => (
        <ActiveBadge
          active={u.active}
          disabled={u.id === currentUserId}
          onToggle={u.id === currentUserId ? undefined : () => setToggleTarget(u)}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Acciones',
      render: u => (
        <RowActions
          onEdit={() => openEdit(u)}
          onDelete={u.id === currentUserId ? undefined : () => setDeleteTarget(u)}
        />
      ),
    },
  ];

  return (
    <PageTransition>
      <div className="space-y-4">
        <PageHeader
          title="Usuarios"
          action={
            <Button onClick={openCreate} size="sm">
              <Plus className="h-4 w-4" />Nuevo usuario
            </Button>
          }
        />

        <DataTable
          columns={columns}
          rows={data?.content ?? []}
          keyExtractor={u => u.id}
          isLoading={isLoading}
          emptyTitle="Sin usuarios"
        />

        <TablePagination
          page={page}
          totalPages={data?.totalPages ?? 0}
          totalElements={data?.totalElements ?? 0}
          entityLabel="usuarios"
          onPrev={() => setPage(p => p - 1)}
          onNext={() => setPage(p => p + 1)}
        />

        {/* Formulario crear / editar */}
        <Dialog open={formOpen} onClose={closeForm} title={editing ? 'Editar usuario' : 'Nuevo usuario'}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {!editing && <Input label="Usuario" {...register('username')} error={errors.username?.message} />}
            {!editing && <Input label={i18n.users.password} type="password" {...register('password')} error={errors.password?.message} />}
            <Input label="Nombre completo" {...register('displayName')} error={errors.displayName?.message} />
            <Input label={i18n.users.phone} {...register('phone')} />
            <FormField label="Roles" error={errors.roles?.message}>
              <div className="flex flex-wrap gap-2">
                {ROLES.map(role => (
                  <button
                    type="button"
                    key={role}
                    onClick={() => toggleRole(role)}
                    className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                      selectedRoles?.includes(role)
                        ? 'bg-gray-800 text-white border-gray-800'
                        : 'bg-white text-gray-600 border-gray-300 hover:border-gray-500'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </FormField>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={closeForm}>Cancelar</Button>
              <Button type="submit" loading={isSubmitting}>{editing ? 'Guardar' : 'Crear'}</Button>
            </div>
          </form>
        </Dialog>

        {/* Confirmar toggle activo */}
        <ConfirmDialog
          open={!!toggleTarget}
          onClose={() => setToggleTarget(null)}
          onConfirm={() => {
            if (toggleTarget) toggleMutation.mutate({ id: toggleTarget.id, active: !toggleTarget.active });
            setToggleTarget(null);
          }}
          title={toggleTarget?.active ? 'Desactivar usuario' : 'Activar usuario'}
          description={
            toggleTarget?.active
              ? `¿Desactivar a "${toggleTarget.displayName}" (${toggleTarget.username})? No podrá iniciar sesión.`
              : `¿Activar a "${toggleTarget?.displayName}" (${toggleTarget?.username})?`
          }
          confirmLabel={toggleTarget?.active ? 'Desactivar' : 'Activar'}
        />

        {/* Confirmar eliminar */}
        <ConfirmDialog
          open={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={() => {
            if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
            setDeleteTarget(null);
          }}
          title="Eliminar usuario"
          description={`¿Eliminar permanentemente a "${deleteTarget?.displayName}" (${deleteTarget?.username})? Esta acción no se puede deshacer.`}
          confirmLabel="Eliminar"
          loading={deleteMutation.isPending}
        />
      </div>
    </PageTransition>
  );
}
