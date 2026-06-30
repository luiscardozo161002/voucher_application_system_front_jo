import { PageTransition } from '@/shared/ui/motion/PageTransition';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { auditApi } from '@/entities/audit.api';
import { TableSkeleton } from '@/shared/ui/skeleton/Skeleton';
import { Button } from '@/shared/ui/button/Button';
import { formatDateTime } from '@/shared/lib/formatters';
import { i18n } from '@/shared/i18n';

export function AuditPage() {
  const [page, setPage] = useState(0);

  const { data, isLoading } = useQuery({
    queryKey: ['audit', page],
    queryFn: () => auditApi.search({ page, size: 50 }),
  });

  return (
    <PageTransition>
    <div className="space-y-4">
      <h1 className="text-lg font-semibold text-gray-900">{i18n.audit.title}</h1>

      <div className="rounded-lg border border-gray-200 bg-white">
        {isLoading ? (
          <div className="p-4"><TableSkeleton rows={8} cols={5} /></div>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs font-medium uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3 text-left">Fecha</th>
                <th className="px-4 py-3 text-left">{i18n.audit.action}</th>
                <th className="px-4 py-3 text-left">Entidad</th>
                <th className="px-4 py-3 text-left">Cambios</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data?.content.map(e => (
                <tr key={e.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">
                    {formatDateTime(e.occurredAt)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-gray-100 px-2 py-0.5 text-xs font-mono text-gray-700">{e.action}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{e.entityType}</td>
                  <td className="max-w-xs truncate px-4 py-3 text-xs text-gray-500">{e.changes ?? i18n.common.empty}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>{data.totalElements} eventos</span>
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
