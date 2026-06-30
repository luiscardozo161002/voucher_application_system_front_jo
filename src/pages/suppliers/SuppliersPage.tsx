import { PageTransition } from '@/shared/ui/motion/PageTransition';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import { supplierApi, type Supplier } from '@/entities/supplier.api';
import { Button } from '@/shared/ui/button/Button';
import { Input } from '@/shared/ui/input/Input';
import { Badge } from '@/shared/ui/badge/Badge';
import { Dialog, ConfirmDialog } from '@/shared/ui/dialog/Dialog';
import { TableSkeleton } from '@/shared/ui/skeleton/Skeleton';
import { ExportButtons } from '@/shared/ui/export/ExportButtons';
import { EmptyState } from '@/shared/ui/empty-state/EmptyState';
import { ApiError } from '@/shared/api/client';
import { i18n } from '@/shared/i18n';

const supplierSchema = z.object({
  code: z.string().min(1, 'La clave es obligatoria').max(50),
  name: z.string().min(1, 'El nombre es obligatorio').max(300),
  phone: z.string().optional(),
});
type SupplierForm = z.infer<typeof supplierSchema>;

export function SuppliersPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'inactive'>('active');
  const [page, setPage] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Supplier | null>(null);
  const [reactivateTarget, setReactivateTarget] = useState<Supplier | null>(null);

  const activeParam = activeFilter === 'all' ? undefined : activeFilter === 'active';

  const { data, isLoading } = useQuery({
    queryKey: ['suppliers', search, activeFilter, page],
    queryFn: () => supplierApi.search({ q: search || undefined, active: activeParam, page, size: 10 }),
  });

  const { data: totalCheck } = useQuery({
    queryKey: ['suppliers-any'],
    queryFn: () => supplierApi.search({ size: 1 }),
    staleTime: 30_000,
  });
  const hasAnyRecords = (totalCheck?.totalElements ?? 0) > 0;

  const fetchAllForExport = async () => {
    const all = await supplierApi.search({ q: search || undefined, active: activeParam, size: 5000 });
    return all.content.map(s => ({ Clave: s.code, Nombre: s.name, Telefono: s.phone ?? '-', Estado: s.active ? 'Activo' : 'Inactivo' }));
  };

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<SupplierForm>({
    resolver: zodResolver(supplierSchema),
  });

  const createMutation = useMutation({
    mutationFn: supplierApi.create,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['suppliers'] }); toast.success('Proveedor creado'); closeDialog(); },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<SupplierForm> }) => supplierApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['suppliers'] }); toast.success('Proveedor actualizado'); closeDialog(); },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });

  const toggleActive = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => supplierApi.update(id, { active }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['suppliers'] }); toast.success('Estado actualizado'); },
  });

  function openCreate() { reset({ code: '', name: '', phone: '' }); setEditing(null); setDialogOpen(true); }
  function openEdit(s: Supplier) { reset({ code: s.code, name: s.name, phone: s.phone ?? '-' }); setEditing(s); setDialogOpen(true); }
  function closeDialog() { setDialogOpen(false); setEditing(null); reset(); }

  async function onSubmit(values: SupplierForm) {
    if (editing) {
      await updateMutation.mutateAsync({
        id: editing.id,
        data: { name: values.name, phone: values.phone || undefined },
      });
    } else {
      await createMutation.mutateAsync(values);
    }
  }

  return (
    <PageTransition>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold text-gray-900">Proveedores</h1>
          <Button onClick={openCreate} size="sm"><Plus className="h-5 w-5" />Nuevo proveedor</Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
            <input
              disabled={!hasAnyRecords}
              className="h-9 w-full rounded-md border border-gray-300 bg-white pl-8 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400 disabled:opacity-40 disabled:cursor-not-allowed"
              placeholder="Buscar por clave o nombre..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(0); }}
            />
          </div>
          <select
            disabled={!hasAnyRecords}
            value={activeFilter}
            onChange={e => { setActiveFilter(e.target.value as typeof activeFilter); setPage(0); }}
            className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <option value="active">Activos</option>
            <option value="inactive">Inactivos</option>
            <option value="all">Todos</option>
          </select>
          <div className={`ml-auto ${!hasAnyRecords ? 'opacity-40 pointer-events-none' : ''}`}>
            <ExportButtons
              fetchAll={fetchAllForExport}
              columns={[
                { header: 'Clave', key: 'Clave' },
                { header: 'Nombre', key: 'Nombre' },
                { header: 'Telefono', key: 'Telefono' },
                { header: 'Estado', key: 'Estado' },
              ]}
              title="Proveedores"
              filename="proveedores"
            />
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white overflow-x-auto">
          {isLoading ? (
            <div className="p-4"><TableSkeleton rows={5} cols={4} /></div>
          ) : !data?.content.length ? (
            <EmptyState title="Sin proveedores" description={i18n.suppliers.createFirst} />
          ) : (
            <table className="w-full min-w-[500px] text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs font-medium uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3 text-left">Clave</th>
                  <th className="px-4 py-3 text-left">Nombre</th>
                  <th className="px-4 py-3 text-left">Telefono</th>
                  <th className="px-4 py-3 text-left">Estado</th>
                  <th className="px-4 py-3 text-left">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.content.map(s => (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs text-gray-600">{s.code}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{s.name}</td>
                    <td className="px-4 py-3 text-gray-600">{s.phone ?? '-'}</td>
                    <td className="px-4 py-3">
                      <Badge variant={s.active ? 'success' : 'default'}>{s.active ? 'Activo' : 'Inactivo'}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => openEdit(s)} className="text-gray-400 hover:text-gray-700 rounded-full p-1.5 text-xs border-gray-400 border bg-gray-100 hover:bg-gray-200 hover:shadow-xl" title="Editar">
                          <Pencil className="h-6 w-6" />
                        </button>
                        {s.active
                          ? <button onClick={() => setDeleteTarget(s)} className="text-red-400 hover:text-red-500 rounded-full p-1.5 text-xs border-red-400 border bg-red-100 hover:bg-red-200 hover:shadow-xl" title="Desactivar">
                            <Trash2 className="h-6 w-6" />
                          </button>
                          : <button onClick={() => setReactivateTarget(s)}
                            className="rounded px-2 py-0.5 text-xs text-green-700 border border-green-300 hover:bg-green-50"
                            title="Reactivar">
                            Reactivar
                          </button>
                        }
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>{data.totalElements} proveedores</span>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Anterior</Button>
              <span className="px-2 py-1">{page + 1} / {data.totalPages}</span>
              <Button variant="secondary" size="sm" disabled={page >= data.totalPages - 1} onClick={() => setPage(p => p + 1)}>Siguiente</Button>
            </div>
          </div>
        )}

        <Dialog open={dialogOpen} onClose={closeDialog} title={editing ? 'Editar proveedor' : 'Nuevo proveedor'}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {!editing && (
              <Input label="Clave" placeholder="PROV-001" {...register('code')} error={errors.code?.message} />
            )}
            <Input label="Nombre" placeholder="Nombre del proveedor" {...register('name')} error={errors.name?.message} />
            <Input label="Telefono" placeholder="773-000-0000" {...register('phone')} error={errors.phone?.message} />
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={closeDialog}>Cancelar</Button>
              <Button type="submit" loading={isSubmitting}>{editing ? 'Guardar' : 'Crear'}</Button>
            </div>
          </form>
        </Dialog>

        <ConfirmDialog
          open={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={() => {
            if (deleteTarget) toggleActive.mutate({ id: deleteTarget.id, active: false });
            setDeleteTarget(null);
            toast.success('Proveedor desactivado');
          }}
          title="Desactivar proveedor"
          description={i18n.suppliers.deactivatePrompt(deleteTarget?.name)}
          confirmLabel="Desactivar"
        />

        <ConfirmDialog
          open={!!reactivateTarget}
          onClose={() => setReactivateTarget(null)}
          onConfirm={() => {
            if (reactivateTarget) toggleActive.mutate({ id: reactivateTarget.id, active: true });
            setReactivateTarget(null);
            toast.success('Proveedor reactivado');
          }}
          title="Reactivar proveedor"
          description={i18n.suppliers.reactivatePrompt(reactivateTarget?.name)}
          confirmLabel="Reactivar"
        />
      </div>
    </PageTransition>
  );
}
