import \{ motion \} from 'framer-motion';
import { PageTransition } from '@/shared/ui/motion/PageTransition';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Search, Pencil } from 'lucide-react';
import { workerApi, type Worker } from '@/entities/worker.api';
import { Button } from '@/shared/ui/button/Button';
import { Input } from '@/shared/ui/input/Input';
import { Badge } from '@/shared/ui/badge/Badge';
import { Dialog } from '@/shared/ui/dialog/Dialog';
import { TableSkeleton } from '@/shared/ui/skeleton/Skeleton';
import { EmptyState } from '@/shared/ui/empty-state/EmptyState';
import { ApiError } from '@/shared/api/client';

const workerSchema = z.object({
  companyCode: z.string().optional(),
  employeeNumber: z.string().optional(),
  name: z.string().min(1, 'El nombre es obligatorio'),
  phone: z.string().optional(),
  workerType: z.enum(['SOCIO', 'EVENTUAL']),
});
type WorkerForm = z.infer<typeof workerSchema>;

export function WorkersPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Worker | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['workers', search, page],
    queryFn: () => workerApi.search({ q: search || undefined, page, size: 20 }),
  });

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<WorkerForm>({
    resolver: zodResolver(workerSchema),
    defaultValues: { workerType: 'SOCIO' },
  });

  const createMutation = useMutation({
    mutationFn: workerApi.create,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['workers'] }); toast.success('Trabajador creado'); closeDialog(); },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<WorkerForm> }) => workerApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['workers'] }); toast.success('Trabajador actualizado'); closeDialog(); },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });

  const toggleActive = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => workerApi.update(id, { active }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['workers'] }); },
  });

  function openCreate() { reset({ companyCode: '', employeeNumber: '', name: '', phone: '', workerType: 'SOCIO' }); setEditing(null); setDialogOpen(true); }
  function openEdit(w: Worker) {
    reset({ companyCode: w.companyCode ?? '', employeeNumber: w.employeeNumber ?? '', name: w.name, phone: w.phone ?? '', workerType: w.workerType });
    setEditing(w); setDialogOpen(true);
  }
  function closeDialog() { setDialogOpen(false); setEditing(null); reset(); }

  async function onSubmit(values: WorkerForm) {
    if (editing) await updateMutation.mutateAsync({ id: editing.id, data: values });
    else await createMutation.mutateAsync(values);
  }

  return (
    <PageTransition>
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-gray-900">Trabajadores</h1>
        <Button onClick={openCreate} size="sm"><Plus className="h-4 w-4" />Nuevo trabajador</Button>
      </div>

      <div className="relative max-w-xs">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
        <input
          className="h-9 w-full rounded-md border border-gray-300 bg-white pl-8 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
          placeholder="Buscar por nombre o clave..."
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(0); }}
        />
      </div>

      <div className="rounded-lg border border-gray-200 bg-white">
        {isLoading ? (
          <div className="p-4"><TableSkeleton rows={5} cols={5} /></div>
        ) : !data?.content.length ? (
          <EmptyState title="Sin trabajadores" />
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs font-medium uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3 text-left">Nombre</th>
                <th className="px-4 py-3 text-left">Clave empresa</th>
                <th className="px-4 py-3 text-left">Tipo</th>
                <th className="px-4 py-3 text-left">Estado</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.content.map(w => (
                <tr key={w.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{w.name}</td>
                  <td className="px-4 py-3 text-gray-600">{w.companyCode ?? '—'}</td>
                  <td className="px-4 py-3">
                    <Badge variant={w.workerType === 'SOCIO' ? 'info' : 'default'}>{w.workerType}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleActive.mutate({ id: w.id, active: !w.active })}>
                      <Badge variant={w.active ? 'success' : 'default'}>{w.active ? 'Activo' : 'Inactivo'}</Badge>
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => openEdit(w)} className="text-gray-400 hover:text-gray-700">
                      <Pencil className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>{data.totalElements} trabajadores</span>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Anterior</Button>
            <span className="px-2 py-1">{page + 1} / {data.totalPages}</span>
            <Button variant="secondary" size="sm" disabled={page >= data.totalPages - 1} onClick={() => setPage(p => p + 1)}>Siguiente</Button>
          </div>
        </div>
      )}

      <Dialog open={dialogOpen} onClose={closeDialog} title={editing ? 'Editar trabajador' : 'Nuevo trabajador'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Nombre" {...register('name')} error={errors.name?.message} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Clave empresa" {...register('companyCode')} />
            <Input label="Num. empleado" {...register('employeeNumber')} />
          </div>
          <Input label="Teléfono" {...register('phone')} />
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Tipo</label>
            <select {...register('workerType')} className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400">
              <option value="SOCIO">Socio</option>
              <option value="EVENTUAL">Eventual</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={closeDialog}>Cancelar</Button>
            <Button type="submit" loading={isSubmitting}>{editing ? 'Guardar' : 'Crear'}</Button>
          </div>
        </form>
      </Dialog>    </div>
    </PageTransition>
  );
}
