import { m } from 'framer-motion';
import { PageTransition } from '@/shared/ui/motion/PageTransition';
import { useReducer } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Plus, FilterX, Search } from 'lucide-react';
import { requestApi } from '@/entities/request.api';
import { Button } from '@/shared/ui/button/Button';
import { Badge } from '@/shared/ui/badge/Badge';
import { TableSkeleton } from '@/shared/ui/skeleton/Skeleton';
import { EmptyState } from '@/shared/ui/empty-state/EmptyState';
import { formatDateTime } from '@/shared/lib/formatters';
import { REQUEST_STATUS_VARIANT, REQUEST_STATUS_LABEL } from '@/shared/constants/requestStatus';
// REQUEST_STATUS_LABEL kept for Badge display
import { ExportButtons } from '@/shared/ui/export/ExportButtons';

type FilterState = { search: string; year: string; month: string; from: string; to: string; page: number };
type FilterAction =
  | { type: 'SET_SEARCH'; value: string }
  | { type: 'SET_YEAR'; value: string }
  | { type: 'SET_MONTH'; value: string }
  | { type: 'SET_FROM'; value: string }
  | { type: 'SET_TO'; value: string }
  | { type: 'SET_PAGE'; value: number }
  | { type: 'RESET_DATES' };

const initialFilter: FilterState = { search: '', year: '', month: '', from: '', to: '', page: 0 };

function filterReducer(state: FilterState, action: FilterAction): FilterState {
  switch (action.type) {
    case 'SET_SEARCH': return { ...state, search: action.value, page: 0 };
    case 'SET_YEAR':   return { ...state, year: action.value, month: '', from: '', to: '', page: 0 };
    case 'SET_MONTH':  return { ...state, month: action.value, from: '', to: '', page: 0 };
    case 'SET_FROM':   return { ...state, from: action.value, year: '', month: '', page: 0 };
    case 'SET_TO':     return { ...state, to: action.value, year: '', month: '', page: 0 };
    case 'SET_PAGE':   return { ...state, page: action.value };
    case 'RESET_DATES': return { ...state, year: '', month: '', from: '', to: '', page: 0 };
  }
}

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 5 }, (_, i) => CURRENT_YEAR - i);
const MONTHS = [
  { value: '01', label: 'Enero' }, { value: '02', label: 'Febrero' },
  { value: '03', label: 'Marzo' }, { value: '04', label: 'Abril' },
  { value: '05', label: 'Mayo' }, { value: '06', label: 'Junio' },
  { value: '07', label: 'Julio' }, { value: '08', label: 'Agosto' },
  { value: '09', label: 'Septiembre' }, { value: '10', label: 'Octubre' },
  { value: '11', label: 'Noviembre' }, { value: '12', label: 'Diciembre' },
];

export function RequestsPage() {
  const navigate = useNavigate();
  const [{ search, year, month, from, to, page }, dispatch] = useReducer(filterReducer, initialFilter);

  // Construir parámetros from/to según los filtros activos
  function buildDateRange() {
    if (from || to) return { from: from ? new Date(from).toISOString() : undefined, to: to ? new Date(to + 'T23:59:59').toISOString() : undefined };
    if (year && month) {
      const lastDay = new Date(+year, +month, 0).getDate();
      return { from: `${year}-${month}-01T00:00:00Z`, to: `${year}-${month}-${lastDay}T23:59:59Z` };
    }
    if (year) return { from: `${year}-01-01T00:00:00Z`, to: `${year}-12-31T23:59:59Z` };
    return {};
  }

  const dateRange = buildDateRange();

  const { data: totalCheck } = useQuery({
    queryKey: ['requests-any'],
    queryFn: () => requestApi.search({ excludeCancelled: true, size: 1 }),
    staleTime: 30_000,
  });
  const hasAnyRecords = (totalCheck?.totalElements ?? 0) > 0;

  const { data, isLoading } = useQuery({
    queryKey: ['requests', search, year, month, from, to, page],
    queryFn: () => requestApi.search({
      q: search || undefined,
      from: dateRange.from,
      to: dateRange.to,
      page,
      size: 10,
      excludeCancelled: true,
    }),
  });

  const fetchAllForExport = async () => {
    const all = await requestApi.search({
      from: dateRange.from, to: dateRange.to,
      excludeCancelled: true, size: 5000,
    });
    return all.content.map(r => ({
      Folio: r.folioFormatted ?? 'Borrador',
      Destino: r.destination,
      Artículos: r.items.length,
      Estado: REQUEST_STATUS_LABEL[r.status],
      Fecha: formatDateTime(r.issuedAt ?? r.createdAt),
    }));
  };

  function resetDateFilters() { dispatch({ type: 'RESET_DATES' }); }

  const hasDateFilter = !!(year || month || from || to);

  return (
    <PageTransition>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold text-gray-900">Solicitudes</h1>
          <Button onClick={() => navigate('/app/requests/new')} size="sm">
            <Plus className="h-4 w-4" />Nueva solicitud
          </Button>
        </div>


        {/* Solo botones de exportar */}
        <div className={`flex justify-between ${!hasAnyRecords ? 'opacity-40 pointer-events-none' : ''}`}>

          {/* Búsqueda */}
          <div className="relative flex-1 min-w-[500px] max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por destino o folio..."
              value={search}
              onChange={e => dispatch({ type: 'SET_SEARCH', value: e.target.value })}
              className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
            />
          </div>
          <ExportButtons
            fetchAll={fetchAllForExport}
            columns={[
              { header: 'Folio', key: 'Folio' },
              { header: 'Destino', key: 'Destino' },
              { header: 'Artículos', key: 'Artículos' },
              { header: 'Estado', key: 'Estado' },
              { header: 'Fecha', key: 'Fecha' },
            ]}
            title="Solicitudes de compra"
            filename="solicitudes"
          />
        </div>

        {/* Filtros fila 2: fecha */}
        <div className={`flex flex-wrap items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 ${!hasAnyRecords ? 'opacity-40 pointer-events-none' : ''}`}>
          <span className="text-xs font-medium text-gray-500 uppercase">Fecha</span>
          <select
            aria-label="Filtrar por año"
            value={year}
            onChange={e => dispatch({ type: 'SET_YEAR', value: e.target.value })}
            className="h-8 rounded-md border border-gray-300 bg-white px-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
          >
            <option value="">Año</option>
            {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <select
            aria-label="Filtrar por mes"
            value={month}
            onChange={e => dispatch({ type: 'SET_MONTH', value: e.target.value })}
            disabled={!year}
            className="h-8 rounded-md border border-gray-300 bg-white px-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400 disabled:opacity-40"
          >
            <option value="">Mes</option>
            {MONTHS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
          </select>
          <span className="text-xs text-gray-400">ó rango exacto:</span>
          <input
            aria-label="Fecha desde"
            type="date" value={from}
            onChange={e => dispatch({ type: 'SET_FROM', value: e.target.value })}
            className="h-8 rounded-md border border-gray-300 bg-white px-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
          />
          <span className="text-xs text-gray-400">—</span>
          <input
            aria-label="Fecha hasta"
            type="date" value={to}
            onChange={e => dispatch({ type: 'SET_TO', value: e.target.value })}
            className="h-8 rounded-md border border-gray-300 bg-white px-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
          />
          {hasDateFilter && (
            <button type="button" onClick={resetDateFilters} className="flex items-center gap-1.5 border border-gray-400 bg-gray-100 hover:bg-gray-200 shadow-xl px-1 py-1 rounded-md">
              <FilterX className="text-blue-500 h-4 w-4" /> Limpiar filtros</button>
          )}
        </div>

        <div className="rounded-lg border border-gray-200 bg-white overflow-x-auto">
          {isLoading ? (
            <div className="p-4"><TableSkeleton rows={6} cols={5} /></div>
          ) : !data?.content.length ? (
            <EmptyState title="Sin solicitudes" description="Crea una nueva solicitud con el botón de arriba." />
          ) : (
            <table className="w-full min-w-[500px] text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs font-medium uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3 text-left">Folio</th>
                  <th className="px-4 py-3 text-left">Destino</th>
                  <th className="px-4 py-3 text-left">Artículos</th>
                  <th className="px-4 py-3 text-left">Estado</th>
                  <th className="px-4 py-3 text-left">Fecha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.content.map((r, i) => (
                  <m.tr
                    key={r.id}
                    className="cursor-pointer hover:bg-gray-50"
                    onClick={() => navigate(`/app/requests/${r.id}`)}
                    onKeyDown={(e) => { if (e.key === 'Enter') navigate(`/app/requests/${r.id}`); }}
                    tabIndex={0}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03, duration: 0.15 }}
                  >
                    <td className="px-4 py-3 font-mono text-xs font-medium text-gray-900">
                      {r.folioFormatted
                        ? r.folioFormatted
                        : <span className="font-sans text-gray-400 italic">Borrador</span>
                      }
                    </td>
                    <td className="max-w-xs truncate px-4 py-3 text-gray-600">{r.destination}</td>
                    <td className="px-4 py-3 text-gray-600">{r.items.length}</td>
                    <td className="px-4 py-3">
                      <Badge variant={REQUEST_STATUS_VARIANT[r.status]}>{REQUEST_STATUS_LABEL[r.status]}</Badge>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">
                      {formatDateTime(r.issuedAt ?? r.createdAt)}
                    </td>
                  </m.tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>{data.totalElements} solicitudes</span>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => dispatch({ type: 'SET_PAGE', value: page - 1 })}>Anterior</Button>
              <span className="px-2 py-1">{page + 1} / {data.totalPages}</span>
              <Button variant="secondary" size="sm" disabled={page >= data.totalPages - 1} onClick={() => dispatch({ type: 'SET_PAGE', value: page + 1 })}>Siguiente</Button>
            </div>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
