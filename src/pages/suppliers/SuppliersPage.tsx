import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus } from 'lucide-react';
import { PageTransition } from '@/shared/ui/motion/PageTransition';
import { DataTable, TablePagination, RowActions } from '@/shared/ui/table';
import type { Column } from '@/shared/ui/table';
import { PageHeader } from '@/shared/ui/page-header/PageHeader';
import { SearchInput } from '@/shared/ui/search/SearchInput';
import { FilterSelect } from '@/shared/ui/filter/FilterSelect';
import { ActiveBadge } from '@/shared/ui/badge/ActiveBadge';
import { Button } from '@/shared/ui/button/Button';
import { Input } from '@/shared/ui/input/Input';
import { Dialog, ConfirmDialog } from '@/shared/ui/dialog/Dialog';
import { ExportButtons } from '@/shared/ui/export/ExportButtons';
import { i18n } from '@/shared/i18n';
import { supplierApi, type Supplier } from '@/entities/supplier.api';
import {
  useSuppliersQuery,
  useSuppliersAnyCheck,
  useCreateSupplier,
  useUpdateSupplier,
  useToggleSupplierActive,
  useDeleteSupplier,
} from './hooks/useSuppliersPage';

const supplierSchema = z.object({
  code: z.string().min(1, 'La clave es obligatoria').max(50),
  name: z.string().min(1, 'El nombre es obligatorio').max(300),
  phone: z.string().optional(),
});
type SupplierForm = z.infer<typeof supplierSchema>;

export function SuppliersPage() {
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'inactive'>('active');
  const [page, setPage] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [toggleTarget, setToggleTarget] = useState<Supplier | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Supplier | null>(null);

  const { data, isLoading } = useSuppliersQuery(search, activeFilter, page);
  const { data: anyCheck } = useSuppliersAnyCheck();
  const hasAnyRecords = (anyCheck?.totalElements ?? 0) > 0;

  const createMutation    = useCreateSupplier();
  const updateMutation    = useUpdateSupplier();
  const toggleMutation    = useToggleSupplierActive();
  const deleteMutation    = useDeleteSupplier();

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<SupplierForm>({
    resolver: zodResolver(supplierSchema),
  });

  function openCreate() {
    reset({ code: '', name: '', phone: '' });
    setEditing(null);
    setFormOpen(true);
  }
  function openEdit(s: Supplier) {
    reset({ code: s.code, name: s.name, phone: s.phone ?? '' });
    setEditing(s);
    setFormOpen(true);
  }
  function closeForm() { setFormOpen(false); setEditing(null); reset(); }

  async function onSubmit(values: SupplierForm) {
    if (editing) {
      await updateMutation.mutateAsync({ id: editing.id, data: { name: values.name, phone: values.phone } });
    } else {
      await createMutation.mutateAsync(values);
    }
    closeForm();
  }

  async function fetchAllForExport() {
    const active = activeFilter === 'all' ? undefined : activeFilter === 'active';
    const all = await supplierApi.search({ q: search || undefined, active, size: 5000 });
    return all.content.map(s => ({
      Clave: s.code,
      Nombre: s.name,
      Telefono: s.phone ?? '-',
      Estado: s.active ? 'Activo' : 'Inactivo',
    }));
  }

  const columns: Column<Supplier>[] = [
    {
      key: 'code',
      header: 'Clave',
      cellClass: 'font-mono text-xs text-gray-600',
      render: s => s.code,
    },
    {
      key: 'name',
      header: 'Nombre',
      cellClass: 'font-medium text-gray-900',
      render: s => s.name,
    },
    {
      key: 'phone',
      header: 'Teléfono',
      cellClass: 'text-gray-600',
      render: s => s.phone ?? '—',
    },
    {
      key: 'active',
      header: 'Estado',
      render: s => (
        <ActiveBadge active={s.active} onToggle={() => setToggleTarget(s)} />
      ),
    },
    {
      key: 'actions',
      header: 'Acciones',
      render: s => (
        <RowActions onEdit={() => openEdit(s)} onDelete={() => setDeleteTarget(s)} />
      ),
    },
  ];

  return (
    <PageTransition>
      <div className="space-y-4">
        <PageHeader
          title="Proveedores"
          action={
            <Button onClick={openCreate} size="sm">
              <Plus className="h-5 w-5" />Nuevo proveedor
            </Button>
          }
        />

        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={search}
            onChange={v => { setSearch(v); setPage(0); }}
            placeholder="Buscar por clave o nombre..."
            disabled={!hasAnyRecords}
          />
          <FilterSelect
            aria-label="Filtrar por estado"
            value={activeFilter}
            onChange={v => { setActiveFilter(v as typeof activeFilter); setPage(0); }}
            disabled={!hasAnyRecords}
          >
            <option value="active">Activos</option>
            <option value="inactive">Inactivos</option>
            <option value="all">Todos</option>
          </FilterSelect>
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

        <DataTable
          columns={columns}
          rows={data?.content ?? []}
          keyExtractor={s => s.id}
          isLoading={isLoading}
          emptyTitle="Sin proveedores"
          emptyDescription={i18n.suppliers.createFirst}
        />

        <TablePagination
          page={page}
          totalPages={data?.totalPages ?? 0}
          totalElements={data?.totalElements ?? 0}
          entityLabel="proveedores"
          onPrev={() => setPage(p => p - 1)}
          onNext={() => setPage(p => p + 1)}
        />

        {/* Formulario crear / editar */}
        <Dialog open={formOpen} onClose={closeForm} title={editing ? 'Editar proveedor' : 'Nuevo proveedor'}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {!editing && (
              <Input label="Clave" placeholder="PROV-001" {...register('code')} error={errors.code?.message} />
            )}
            <Input label="Nombre" placeholder="Nombre del proveedor" {...register('name')} error={errors.name?.message} />
            <Input label="Teléfono" placeholder="773-000-0000" {...register('phone')} />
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
          title={toggleTarget?.active ? 'Desactivar proveedor' : 'Activar proveedor'}
          description={
            toggleTarget?.active
              ? i18n.suppliers.deactivatePrompt(toggleTarget.name)
              : i18n.suppliers.reactivatePrompt(toggleTarget?.name)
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
          title="Eliminar proveedor"
          description={`¿Eliminar permanentemente a "${deleteTarget?.name}"? Esta acción no se puede deshacer.`}
          confirmLabel="Eliminar"
        />
      </div>
    </PageTransition>
  );
}
