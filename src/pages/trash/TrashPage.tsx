import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { m } from 'framer-motion';
import { RotateCcw, Trash2 } from 'lucide-react';
import { requestApi } from '@/entities/request.api';
import { PageTransition } from '@/shared/ui/motion/PageTransition';
import { Button } from '@/shared/ui/button/Button';
import { ConfirmDialog } from '@/shared/ui/dialog/Dialog';
import { TableSkeleton } from '@/shared/ui/skeleton/Skeleton';
import { EmptyState } from '@/shared/ui/empty-state/EmptyState';
import { formatDateTime } from '@/shared/lib/formatters';
import { ApiError } from '@/shared/api/client';
import type { Request } from '@/entities/request.api';
import { i18n } from '@/shared/i18n';

export function TrashPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [deleteTarget, setDeleteTarget] = useState<Request | null>(null);
  const [confirmDeleteSelected, setConfirmDeleteSelected] = useState(false);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['trash', page],
    queryFn: () => requestApi.search({ status: 'CANCELADA', page, size: 10 }),
  });

  function invalidate() {
    qc.invalidateQueries({ queryKey: ['trash'] });
    qc.invalidateQueries({ queryKey: ['requests'] });
    qc.invalidateQueries({ queryKey: ['request-stats'] });
    setSelected(new Set());
  }

  const restore = useMutation({
    mutationFn: (id: string) => requestApi.restore(id),
    onSuccess: (restored) => {
      qc.setQueryData(['request', restored.id], restored);
      qc.invalidateQueries({ queryKey: ['request', restored.id] });
      invalidate();
      toast.success('Solicitud restaurada');
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });

  const deleteOne = useMutation({
    mutationFn: (id: string) => requestApi.deletePermanently(id),
    onSuccess: () => { invalidate(); setDeleteTarget(null); toast.success('Solicitud eliminada'); },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });

  const deleteSelected = useMutation({
    mutationFn: () => Promise.all([...selected].map(id => requestApi.deletePermanently(id))),
    onSuccess: () => { invalidate(); setConfirmDeleteSelected(false); toast.success(`${selected.size} solicitudes eliminadas`); },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });

  const deleteAll = useMutation({
    mutationFn: () => requestApi.deleteTrashAll(),
    onSuccess: () => { invalidate(); setConfirmDeleteAll(false); toast.success('Papelera vaciada'); },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });

  const allIds = data?.content.map(r => r.id) ?? [];
  const allSelected = allIds.length > 0 && allIds.every(id => selected.has(id));

  function toggleAll() {
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(allIds));
  }

  function toggleOne(id: string) {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelected(next);
  }

  return (
    <PageTransition>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold text-gray-900">Papelera</h1>
            <p className="text-sm text-gray-500 mt-0.5">Solicitudes eliminadas. Puedes restaurarlas o eliminarlas definitivamente.</p>
          </div>
          <div className="flex items-center gap-2">
            {selected.size > 0 && (
              <Button variant="secondary" size="sm" onClick={() => setConfirmDeleteSelected(true)} className='border-gray-400 border bg-gray-100 hover:bg-gray-200 shadow-xl'>
                <Trash2 className="h-4 w-4" />Eliminar seleccionadas ({selected.size})
              </Button>
            )}
            {(data?.totalElements ?? 0) > 0 && (
              <Button variant="secondary" size="sm" onClick={() => setConfirmDeleteAll(true)} className='border-gray-400 border bg-gray-100 hover:bg-gray-200 shadow-xl'>
                <Trash2 className="h-4 w-4" />Vaciar papelera
              </Button>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white overflow-x-auto">
          {isLoading ? (
            <div className="p-4"><TableSkeleton rows={4} cols={5} /></div>
          ) : !data?.content.length ? (
            <EmptyState title={i18n.trash.emptyTitle} description="No hay solicitudes eliminadas." />
          ) : (
            <table className="w-full min-w-[580px] text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs font-medium uppercase text-gray-500">
                <tr>
                  <th className="px-3 py-3">
                    <input type="checkbox" aria-label="Seleccionar todo" checked={allSelected} onChange={toggleAll}
                      className="h-4 w-4 rounded border-gray-300 text-gray-900 focus:ring-gray-400" />
                  </th>
                  <th className="px-4 py-3 text-left">Folio</th>
                  <th className="px-4 py-3 text-left">Destino</th>
                  <th className="px-4 py-3 text-left">Motivo</th>
                  <th className="px-4 py-3 text-left">Eliminada</th>
                  <th className="px-4 py-3 text-left">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.content.map((r, i) => (
                  <m.tr
                    key={r.id}
                    className={`cursor-pointer hover:bg-gray-50 ${selected.has(r.id) ? 'bg-blue-50' : ''}`}
                    onClick={() => navigate(`/app/requests/${r.id}`)}
                    onKeyDown={(e) => { if (e.key === 'Enter') navigate(`/app/requests/${r.id}`); }}
                    tabIndex={0}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04, duration: 0.15 }}
                  >
                    <td className="px-3 py-3 text-center" onClick={e => e.stopPropagation()}>
                      <input type="checkbox" aria-label={`Seleccionar ${r.folioFormatted ?? 'borrador'}`} checked={selected.has(r.id)} onChange={() => toggleOne(r.id)}
                        className="h-4 w-4 rounded border-gray-300 text-gray-900 focus:ring-gray-400" />
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-medium text-gray-600">
                      {r.folioFormatted ?? <span className="font-sans text-gray-400 italic">Sin folio</span>}
                    </td>
                    <td className="max-w-xs truncate px-4 py-3 text-gray-700">
                      {r.destination}
                    </td>
                    <td className="max-w-[160px] truncate px-4 py-3 text-red-600 text-xs">{r.cancellationReason ?? i18n.common.empty}</td>
                    <td className="px-4 py-3 text-gray-400 text-xs">
                      {r.cancelledAt ? formatDateTime(r.cancelledAt) : i18n.common.empty}
                    </td>
                    <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1">
                        <button type="button" onClick={() => restore.mutate(r.id)}
                          className="text-gray-400 hover:text-gray-700 rounded-full p-1.5 text-xs border-gray-400 border bg-gray-100 hover:bg-gray-200 hover:shadow-xl"
                          title="Restaurar">
                          <RotateCcw className="h-6 w-6" />
                        </button>
                        <button type="button" onClick={() => setDeleteTarget(r)}
                          className="text-red-400 hover:text-red-500 rounded-full p-1.5 text-xs border-red-400 border bg-red-100 hover:bg-red-200 hover:shadow-xl"
                          title="Eliminar definitivamente">
                          <Trash2 className="h-6 w-6" />
                        </button>
                      </div>
                    </td>
                  </m.tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>{data.totalElements} solicitudes eliminadas</span>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Anterior</Button>
              <span className="px-2 py-1">{page + 1} / {data.totalPages}</span>
              <Button variant="secondary" size="sm" disabled={page >= data.totalPages - 1} onClick={() => setPage(p => p + 1)}>Siguiente</Button>
            </div>
          </div>
        )}

        <ConfirmDialog
          open={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={() => deleteTarget && deleteOne.mutate(deleteTarget.id)}
          title="Eliminar definitivamente"
          description={i18n.trash.deleteOnePrompt(deleteTarget?.folioFormatted)}
          confirmLabel="Eliminar"
          loading={deleteOne.isPending}
        />

        <ConfirmDialog
          open={confirmDeleteSelected}
          onClose={() => setConfirmDeleteSelected(false)}
          onConfirm={() => deleteSelected.mutate()}
          title={`Eliminar ${selected.size} seleccionadas`}
          description={i18n.trash.deleteSelectedPrompt(selected.size)}
          confirmLabel="Eliminar todas"
          loading={deleteSelected.isPending}
        />

        <ConfirmDialog
          open={confirmDeleteAll}
          onClose={() => setConfirmDeleteAll(false)}
          onConfirm={() => deleteAll.mutate()}
          title="Vaciar papelera"
          description={i18n.trash.emptyTrashPrompt}
          confirmLabel="Vaciar papelera"
          loading={deleteAll.isPending}
        />
      </div>
    </PageTransition>
  );
}
