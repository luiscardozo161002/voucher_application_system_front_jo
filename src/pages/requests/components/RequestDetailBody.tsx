import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/shared/ui/button/Button';
import { formatCurrency } from '@/shared/lib/formatters';
import { i18n } from '@/shared/i18n';
import type { Request, RequestItem } from '@/entities/request.api';

interface Props {
  request: Request;
  isIssued: boolean;
  total: number;
  onAddItem: () => void;
  onRemoveItem: (item: RequestItem) => void;
}

export function RequestDetailBody({ request, isIssued, total, onAddItem, onRemoveItem }: Props) {
  return (
    <>
      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-xs text-gray-500 uppercase">Destino</dt>
            <dd className="mt-0.5 text-gray-900">{request.destination}</dd>
          </div>
          <div>
            <dt className="text-xs text-gray-500 uppercase">Autoriza</dt>
            <dd className="mt-0.5 text-gray-900">{request.authorizer ?? i18n.common.empty}</dd>
          </div>
          {request.cancellationReason && (
            <div className="col-span-2">
              <dt className="text-xs text-gray-500 uppercase">{i18n.requests.cancellationReason}</dt>
              <dd className="mt-0.5 text-red-600">{request.cancellationReason}</dd>
            </div>
          )}
        </dl>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
          <h2 className="text-sm font-medium text-gray-900">{i18n.requests.articles} ({request.items.length}/8)</h2>
          {isIssued && request.items.length < 8 && (
            <Button size="sm" variant="secondary" onClick={onAddItem}>
              <Plus className="h-4 w-4" />Agregar
            </Button>
          )}
        </div>

        {!request.items.length ? (
          <p className="p-4 text-sm text-gray-500">{i18n.requests.noArticles}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-sm">
              <thead className="bg-gray-50 text-xs font-medium uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-2 text-left">#</th>
                  <th className="px-4 py-2 text-left">{i18n.requests.description}</th>
                  <th className="px-4 py-2 text-right">Cant.</th>
                  <th className="px-4 py-2 text-left">Unidad</th>
                  <th className="px-4 py-2 text-right">C. Unitario</th>
                  <th className="px-4 py-2 text-right">Total</th>
                  {isIssued && <th className="px-4 py-2 w-10" />}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {request.items.map(item => (
                  <tr key={item.id}>
                    <td className="px-4 py-2 text-gray-500">{item.position}</td>
                    <td className="px-4 py-2 text-gray-900">{item.description}</td>
                    <td className="px-4 py-2 text-right text-gray-600">{item.quantity ?? ''}</td>
                    <td className="px-4 py-2 text-gray-600">{item.unit ?? ''}</td>
                    <td className="px-4 py-2 text-right text-gray-600">
                      {item.unitCost ? formatCurrency(item.unitCost) : ''}
                    </td>
                    <td className="px-4 py-2 text-right font-medium text-gray-900">
                      {item.total ? formatCurrency(item.total) : ''}
                    </td>
                    {isIssued && (
                      <td className="px-4 py-2 text-right">
                        <button type="button" onClick={() => onRemoveItem(item)}
                          className="text-gray-400 hover:text-red-500" title={i18n.requests.deleteArticle}>
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
                {total > 0 && (
                  <tr className="border-t-2 border-gray-200 bg-gray-50">
                    <td colSpan={isIssued ? 5 : 4} className="px-4 py-2 text-right text-xs font-medium uppercase text-gray-500">
                      Total general
                    </td>
                    <td className="px-4 py-2 text-right font-semibold text-gray-900">{formatCurrency(total)}</td>
                    {isIssued && <td />}
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
