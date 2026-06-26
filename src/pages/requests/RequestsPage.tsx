import \{ motion \} from 'framer-motion';
import { PageTransition } from '@/shared/ui/motion/PageTransition';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { requestApi } from '@/entities/request.api';
import type { RequestStatus } from '@/shared/types/api';
import { Button } from '@/shared/ui/button/Button';
import { Badge } from '@/shared/ui/badge/Badge';
import { TableSkeleton } from '@/shared/ui/skeleton/Skeleton';
import { EmptyState } from '@/shared/ui/empty-state/EmptyState';
import { formatDateTime, formatFolio } from '@/shared/lib/formatters';

const STATUS_LABEL: Record<RequestStatus, string> = {
  BORRADOR: 'Borrador', EMITIDA: 'Emitida', CANCELADA: 'Cancelada',
};
const STATUS_VARIANT: Record<RequestStatus, 'default' | 'success' | 'danger'> = {
  BORRADOR: 'default', EMITIDA: 'success', CANCELADA: 'danger',
};

export function RequestsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<RequestStatus | ''>('');
  const [page, setPage] = useState(0);

  const { data, isLoading } = useQuery({
    queryKey: ['requests', search, status, page],
    queryFn: () => requestApi.search({
      folio: search || undefined,
      status: status || undefined,
      page, size: 20,
    }),
  });

  return (
    <PageTransition>
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-gray-900">Solicitudes</h1>
        <Button onClick={() => navigate('/app/requests/new')} size="sm">
          <Plus className="h-4 w-4" />Nueva solicitud
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative max-w-xs flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
          <input
            className="h-9 w-full rounded-md border border-gray-300 bg-white pl-8 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
            placeholder="Buscar por folio..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(0); }}
          />
        </div>
        <select
          className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
          value={status}
          onChange={e => { setStatus(e.target.value as RequestStatus | ''); setPage(0); }}
        >
          <option value="">Todos los estados</option>
          <option value="BORRADOR">Borrador</option>
          <option value="EMITIDA">Emitida</option>
          <option value="CANCELADA">Cancelada</option>
        </select>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white">
        {isLoading ? (
          <div className="p-4"><TableSkeleton rows={6} cols={5} /></div>
        ) : !data?.content.length ? (
          <EmptyState title="Sin solicitudes" description="Crea una nueva solicitud con el botón de arriba." />
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs font-medium uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3 text-left">Folio</th>
                <th className="px-4 py-3 text-left">Destino</th>
                <th className="px-4 py-3 text-left">Renglones</th>
                <th className="px-4 py-3 text-left">Estado</th>
                <th className="px-4 py-3 text-left">Fecha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.content.map((r, i) => (
                <motion.tr
                  key={r.id}
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => navigate(`/app/requests/${r.id}`)}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03, duration: 0.15 }}
                >
                  <td className="px-4 py-3 font-mono text-xs font-medium text-gray-900">
                    {r.folioFormatted ?? '—'}
                  </td>
                  <td className="max-w-xs truncate px-4 py-3 text-gray-600">{r.destination}</td>
                  <td className="px-4 py-3 text-gray-600">{r.items.length}</td>
                  <td className="px-4 py-3">
                    <Badge variant={STATUS_VARIANT[r.status]}>{STATUS_LABEL[r.status]}</Badge>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {formatDateTime(r.issuedAt ?? r.createdAt)}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>{data.totalElements} solicitudes</span>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Anterior</Button>
            <span className="px-2 py-1">{page + 1} / {data.totalPages}</span>
            <Button variant="secondary" size="sm" disabled={page >= data.totalPages - 1} onClick={() => setPage(p => p + 1)}>Siguiente</Button>
          </div>
        </div>
      )}    </div>
    </PageTransition>
  );
}
