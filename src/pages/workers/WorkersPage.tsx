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
import { Badge } from '@/shared/ui/badge/Badge';
import { Button } from '@/shared/ui/button/Button';
import { Input } from '@/shared/ui/input/Input';
import { FormSelect } from '@/shared/ui/form';
import { Dialog, ConfirmDialog } from '@/shared/ui/dialog/Dialog';
import { ExportButtons } from '@/shared/ui/export/ExportButtons';
import { workerApi, type Worker } from '@/entities/worker.api';
import {
  useWorkersQuery,
  useWorkersAnyCheck,
  useCreateWorker,
  useUpdateWorker,
  useToggleWorkerActive,
  useDeleteWorker,
} from './hooks/useWorkersPage';

const workerSchema = z.object({
  companyCode:    z.string().optional(),
  employeeNumber: z.string().optional(),
  name:           z.string().min(1, 'El nombre es obligatorio'),
  phone:          z.string().optional(),
  workerType:     z.enum(['SOCIO', 'EVENTUAL']),
});
type WorkerForm = z.infer<typeof workerSchema>;

export function WorkersPage() {
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'inactive'>('active');
  const [typeFilter, setTypeFilter] = useState<'all' | 'SOCIO' | 'EVENTUAL'>('all');
  const [page, setPage] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Worker | null>(null);
  const [toggleTarget, setToggleTarget] = useState<Worker | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Worker | null>(null);

  const { data, isLoading } = useWorkersQuery({
    activeFilter,
    q: search || undefined,
    workerType: typeFilter === 'all' ? undefined : typeFilter,
    page,
    size: 10,
  });
  const { data: anyCheck } = useWorkersAnyCheck();
  const hasAnyRecords = (anyCheck?.totalElements ?? 0) > 0;

  const createMutation = useCreateWorker();
  const updateMutation = useUpdateWorker();
  const toggleMutation = useToggleWorkerActive();
  const deleteMutation = useDeleteWorker();

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<WorkerForm>({
    resolver: zodResolver(workerSchema),
    defaultValues: { workerType: 'SOCIO' },
  });

  function openCreate() {
    reset({ companyCode: '', employeeNumber: '', name: '', phone: '', workerType: 'SOCIO' });
    setEditing(null);
    setFormOpen(true);
  }
  function openEdit(w: Worker) {
    reset({
      companyCode: w.companyCode ?? '',
      employeeNumber: w.employeeNumber ?? '',
      name: w.name,
      phone: w.phone ?? '',
      workerType: w.workerType,
    });
    setEditing(w);
    setFormOpen(true);
  }
  function closeForm() { setFormOpen(false); setEditing(null); reset(); }

  async function onSubmit(values: WorkerForm) {
    if (editing) {
      await updateMutation.mutateAsync({ id: editing.id, data: values });
    } else {
      await createMutation.mutateAsync(values);
    }
    closeForm();
  }

  async function fetchAllForExport() {
    const active = activeFilter === 'all' ? undefined : activeFilter === 'active';
    const all = await workerApi.search({
      q: search || undefined,
      active,
      workerType: typeFilter === 'all' ? undefined : typeFilter,
      size: 5000,
    });
    return all.content.map(w => ({
      Nombre: w.name,
      'Clave Empresa': w.companyCode ?? '',
      'Num. Empleado': w.employeeNumber ?? '',
      Tipo: w.workerType,
      Estado: w.active ? 'Activo' : 'Inactivo',
    }));
  }

  const columns: Column<Worker>[] = [
    {
      key: 'name',
      header: 'Nombre',
      cellClass: 'font-medium text-gray-900',
      render: w => w.name,
    },
    {
      key: 'companyCode',
      header: 'Clave empresa',
      cellClass: 'text-gray-600',
      render: w => w.companyCode ?? '—',
    },
    {
      key: 'employeeNumber',
      header: 'No. empleado',
      cellClass: 'text-gray-600',
      render: w => w.employeeNumber ?? '—',
    },
    {
      key: 'workerType',
      header: 'Tipo',
      render: w => (
        <Badge variant={w.workerType === 'SOCIO' ? 'info' : 'default'}>{w.workerType}</Badge>
      ),
    },
    {
      key: 'active',
      header: 'Estado',
      render: w => (
        <ActiveBadge active={w.active} onToggle={() => setToggleTarget(w)} />
      ),
    },
    {
      key: 'actions',
      header: 'Acciones',
      render: w => (
        <RowActions onEdit={() => openEdit(w)} onDelete={() => setDeleteTarget(w)} />
      ),
    },
  ];

  return (
    <PageTransition>
      <div className="space-y-4">
        <PageHeader
          title="Trabajadores"
          action={
            <Button onClick={openCreate} size="sm">
              <Plus className="h-5 w-5" />Nuevo trabajador
            </Button>
          }
        />

        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={search}
            onChange={v => { setSearch(v); setPage(0); }}
            placeholder="Buscar por nombre o clave..."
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
          <FilterSelect
            aria-label="Filtrar por tipo"
            value={typeFilter}
            onChange={v => { setTypeFilter(v as typeof typeFilter); setPage(0); }}
            disabled={!hasAnyRecords}
          >
            <option value="all">Todos los tipos</option>
            <option value="SOCIO">Socio</option>
            <option value="EVENTUAL">Eventual</option>
          </FilterSelect>
          <div className={`ml-auto ${!hasAnyRecords ? 'opacity-40 pointer-events-none' : ''}`}>
            <ExportButtons
              fetchAll={fetchAllForExport}
              columns={[
                { header: 'Nombre', key: 'Nombre' },
                { header: 'Clave Empresa', key: 'Clave Empresa' },
                { header: 'Num. Empleado', key: 'Num. Empleado' },
                { header: 'Tipo', key: 'Tipo' },
                { header: 'Estado', key: 'Estado' },
              ]}
              title="Trabajadores"
              filename="trabajadores"
            />
          </div>
        </div>

        <DataTable
          columns={columns}
          rows={data?.content ?? []}
          keyExtractor={w => w.id}
          isLoading={isLoading}
          emptyTitle="Sin trabajadores"
        />

        <TablePagination
          page={page}
          totalPages={data?.totalPages ?? 0}
          totalElements={data?.totalElements ?? 0}
          entityLabel="trabajadores"
          onPrev={() => setPage(p => p - 1)}
          onNext={() => setPage(p => p + 1)}
        />

        {/* Formulario crear / editar */}
        <Dialog open={formOpen} onClose={closeForm} title={editing ? 'Editar trabajador' : 'Nuevo trabajador'}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Nombre" {...register('name')} error={errors.name?.message} />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Clave empresa" {...register('companyCode')} />
              <Input label="Num. empleado" {...register('employeeNumber')} />
            </div>
            <Input label="Teléfono" {...register('phone')} />
            <FormSelect label="Tipo" {...register('workerType')}>
              <option value="SOCIO">Socio</option>
              <option value="EVENTUAL">Eventual</option>
            </FormSelect>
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
          title={toggleTarget?.active ? 'Desactivar trabajador' : 'Activar trabajador'}
          description={
            toggleTarget?.active
              ? `¿Desactivar a "${toggleTarget.name}"? Podrás reactivarlo desde el listado.`
              : `¿Activar a "${toggleTarget?.name}"?`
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
          title="Eliminar trabajador"
          description={`¿Eliminar permanentemente a "${deleteTarget?.name}"? Esta acción no se puede deshacer.`}
          confirmLabel="Eliminar"
        />
      </div>
    </PageTransition>
  );
}
