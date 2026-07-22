import type { ReactNode } from 'react';
import { TableSkeleton } from '@/shared/ui/skeleton/Skeleton';
import { EmptyState } from '@/shared/ui/empty-state/EmptyState';
import { Button } from '@/shared/ui/button/Button';

// ---------------------------------------------------------------------------
// DataTable
// ---------------------------------------------------------------------------

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  headerClass?: string;
  cellClass?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  keyExtractor: (row: T) => string;
  isLoading?: boolean;
  skeletonRows?: number;
  onRowClick?: (row: T) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  minWidth?: string;
}

export function DataTable<T>({
  columns,
  rows,
  keyExtractor,
  isLoading = false,
  skeletonRows = 5,
  onRowClick,
  emptyTitle = 'Sin datos',
  emptyDescription,
  minWidth = '500px',
}: DataTableProps<T>) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white overflow-x-auto">
      {isLoading ? (
        <div className="p-4">
          <TableSkeleton rows={skeletonRows} cols={columns.length} />
        </div>
      ) : !rows.length ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <table className="w-full text-sm" style={{ minWidth }}>
          <thead className="border-b border-gray-200 bg-gray-50 text-xs font-medium uppercase text-gray-500">
            <tr>
              {columns.map(col => (
                <th key={col.key} className={`px-4 py-3 text-left ${col.headerClass ?? ''}`}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map(row => (
              <tr
                key={keyExtractor(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                onKeyDown={onRowClick ? (e) => { if (e.key === 'Enter') onRowClick(row); } : undefined}
                tabIndex={onRowClick ? 0 : undefined}
                className={`hover:bg-gray-50 ${onRowClick ? 'cursor-pointer' : ''}`}
              >
                {columns.map(col => (
                  <td key={col.key} className={`px-4 py-3 ${col.cellClass ?? ''}`}>
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// TablePagination
// ---------------------------------------------------------------------------

interface PaginationProps {
  page: number;
  totalPages: number;
  totalElements: number;
  entityLabel: string;
  onPrev: () => void;
  onNext: () => void;
}

export function TablePagination({
  page,
  totalPages,
  totalElements,
  entityLabel,
  onPrev,
  onNext,
}: PaginationProps) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between text-sm text-gray-600">
      <span>
        {totalElements} {entityLabel}
      </span>
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" disabled={page === 0} onClick={onPrev}>
          Anterior
        </Button>
        <span className="px-2 py-1">
          {page + 1} / {totalPages}
        </span>
        <Button
          variant="secondary"
          size="sm"
          disabled={page >= totalPages - 1}
          onClick={onNext}
        >
          Siguiente
        </Button>
      </div>
    </div>
  );
}
