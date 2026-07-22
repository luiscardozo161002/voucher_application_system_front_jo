import { PageTransition } from '@/shared/ui/motion/PageTransition';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { auditApi } from '@/entities/audit.api';
import type { AuditEvent } from '@/entities/audit.api';
import { TableSkeleton } from '@/shared/ui/skeleton/Skeleton';
import { Button } from '@/shared/ui/button/Button';
import { Badge } from '@/shared/ui/badge/Badge';
import { formatDateTime } from '@/shared/lib/formatters';
import { i18n } from '@/shared/i18n';
import { FilterX, Download } from 'lucide-react';

const ACTION_OPTIONS = [
  'USER_CREATED', 'USER_UPDATED', 'USER_DELETED',
  'SUPPLIER_CREATED', 'SUPPLIER_UPDATED', 'SUPPLIER_DELETED',
  'WORKER_CREATED', 'WORKER_UPDATED', 'WORKER_DELETED',
  'REQUEST_ISSUED', 'REQUEST_CANCELLED',
];

const ENTITY_OPTIONS = ['User', 'Supplier', 'Worker', 'Request'];

function getActionVariant(action: string): 'success' | 'info' | 'danger' | 'warning' | 'default' {
  if (action.endsWith('_CREATED')) return 'success';
  if (action.endsWith('_UPDATED')) return 'info';
  if (action.endsWith('_DELETED') || action.endsWith('_CANCELLED')) return 'danger';
  if (action.endsWith('_ISSUED')) return 'warning';
  return 'default';
}

function extractActor(changes: string | null): string {
  if (!changes) return '—';
  const match = changes.match(/(?:^|,)actor=([^,]+)/);
  return match ? match[1] : '—';
}

const KEY_LABELS: Record<string, string> = {
  folio: 'Folio',
  proveedor: 'Proveedor',
  motivo: 'Motivo',
  reason: 'Motivo',
  username: 'Usuario',
  code: 'Clave',
  name: 'Nombre',
  employeeNumber: 'No. Empleado',
};

function extractDetailPairs(changes: string | null): { key: string; value: string }[] {
  if (!changes) return [];
  return changes
    .split(',')
    .filter(part => !part.startsWith('actor=') && part.includes('='))
    .map(part => {
      const idx = part.indexOf('=');
      const key = part.slice(0, idx).trim();
      const value = part.slice(idx + 1).trim();
      return { key: KEY_LABELS[key] ?? key, value };
    });
}

function exportTxt(events: AuditEvent[]) {
  const lines = events.map(e => {
    const date = formatDateTime(e.occurredAt);
    const actor = extractActor(e.changes);
    const detail = extractDetailPairs(e.changes).map(p => `${p.key}: ${p.value}`).join(' | ');
    return `[${date}] ${actor} | ${e.action} | ${e.entityType} | ${detail}`;
  });
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `auditoria-${new Date().toISOString().slice(0, 10)}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

export function AuditPage() {
  const [page, setPage] = useState(0);
  const [action, setAction] = useState('');
  const [entityType, setEntityType] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['audit', page, action, entityType, from, to],
    queryFn: () => auditApi.search({
      page,
      size: 20,
      action: action || undefined,
      entityType: entityType || undefined,
      from: from || undefined,
      to: to || undefined,
    }),
  });

  const clearFilters = () => {
    setAction('');
    setEntityType('');
    setFrom('');
    setTo('');
    setPage(0);
  };

  const hasFilters = action || entityType || from || to;

  return (
    <PageTransition>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h1 className="text-lg font-semibold text-gray-900">{i18n.audit.title}</h1>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => data?.content && exportTxt(data.content)}
            disabled={!data?.content?.length}
          >
            <Download className="h-4 w-4" />
            Exportar .txt
          </Button>
        </div>

        {/* Filtros */}
        <div className="flex flex-wrap gap-3 rounded-lg border border-gray-200 bg-white p-4">
          <div className="flex flex-col gap-1 min-w-[160px]">
            <label htmlFor="audit-action" className="text-xs font-medium text-gray-500">Acción</label>
            <select
              id="audit-action"
              value={action}
              onChange={e => { setAction(e.target.value); setPage(0); }}
              className="h-9 rounded-md border border-gray-300 bg-white px-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-400"
            >
              <option value="">Todas</option>
              {ACTION_OPTIONS.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>

          <div className="flex flex-col gap-1 min-w-[140px]">
            <label htmlFor="audit-entity" className="text-xs font-medium text-gray-500">Entidad</label>
            <select
              id="audit-entity"
              value={entityType}
              onChange={e => { setEntityType(e.target.value); setPage(0); }}
              className="h-9 rounded-md border border-gray-300 bg-white px-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-400"
            >
              <option value="">Todas</option>
              {ENTITY_OPTIONS.map(e => <option key={e} value={e}>{e}</option>)}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="audit-from" className="text-xs font-medium text-gray-500">Desde</label>
            <input
              id="audit-from"
              type="date"
              value={from}
              onChange={e => { setFrom(e.target.value); setPage(0); }}
              className="h-9 rounded-md border border-gray-300 bg-white px-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-400"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="audit-to" className="text-xs font-medium text-gray-500">Hasta</label>
            <input
              id="audit-to"
              type="date"
              value={to}
              onChange={e => { setTo(e.target.value); setPage(0); }}
              className="h-9 rounded-md border border-gray-300 bg-white px-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-400"
            />
          </div>

          {hasFilters && (
            <div className="flex items-end">
              <button type="button" onClick={clearFilters} className="flex items-center gap-1.5 border border-gray-400 bg-gray-100 hover:bg-gray-200 shadow-xl px-1 py-1 rounded-md">
                <FilterX className="text-blue-500 h-4 w-4" /> Limpiar filtros</button>
            </div>
          )}
        </div>

        {/* Tabla */}
        <div className="rounded-lg border border-gray-200 bg-white overflow-x-auto">
          {isLoading ? (
            <div className="p-4"><TableSkeleton rows={8} cols={5} /></div>
          ) : (
            <table className="w-full min-w-[700px] text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs font-medium uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3 text-left whitespace-nowrap">Fecha</th>
                  <th className="px-4 py-3 text-left">Actor</th>
                  <th className="px-4 py-3 text-left">{i18n.audit.action}</th>
                  <th className="px-4 py-3 text-left">Entidad</th>
                  <th className="px-4 py-3 text-left">Detalle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data?.content.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-sm text-gray-400">
                      {i18n.common.empty}
                    </td>
                  </tr>
                )}
                {data?.content.map(e => (
                  <tr key={e.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">
                      {formatDateTime(e.occurredAt)}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-700">
                      {extractActor(e.changes)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={getActionVariant(e.action)}>
                        {e.action}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-gray-100 px-2 py-0.5 text-xs font-mono text-gray-600">
                        {e.entityType}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {extractDetailPairs(e.changes).length === 0 ? (
                          <span className="text-xs text-gray-400">—</span>
                        ) : extractDetailPairs(e.changes).map(({ key, value }) => (
                          <span key={key} className="inline-flex items-center gap-1 rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-700">
                            <span className="font-medium text-gray-500">{key}:</span>
                            {value}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Paginación */}
        {data && (
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>{data.totalElements} eventos</span>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={page === 0}
                onClick={() => setPage(p => p - 1)}
              >
                Anterior
              </Button>
              <span className="px-2 py-1">{page + 1} / {data.totalPages || 1}</span>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= (data.totalPages - 1)}
                onClick={() => setPage(p => p + 1)}
              >
                Siguiente
              </Button>
            </div>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
