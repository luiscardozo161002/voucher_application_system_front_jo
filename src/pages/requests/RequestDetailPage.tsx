import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Plus, Trash2, FileDown, Printer, Send, XCircle, X } from 'lucide-react';
import { requestApi } from '@/entities/request.api';
import { supplierApi } from '@/entities/supplier.api';
import { workerApi } from '@/entities/worker.api';
import { settingsApi } from '@/shared/api/settings.api';
import { Button } from '@/shared/ui/button/Button';
import { Input } from '@/shared/ui/input/Input';
import { Badge } from '@/shared/ui/badge/Badge';
import { Dialog, ConfirmDialog } from '@/shared/ui/dialog/Dialog';
import { Skeleton } from '@/shared/ui/skeleton/Skeleton';
import { formatDateTime, formatCurrency } from '@/shared/lib/formatters';
import { ApiError } from '@/shared/api/client';
import type { RequestStatus } from '@/shared/types/api';

const STATUS_VARIANT: Record<RequestStatus, 'default' | 'success' | 'danger'> = {
  BORRADOR: 'default', EMITIDA: 'success', CANCELADA: 'danger',
};

const itemSchema = z.object({
  workerId: z.string().optional(),
  description: z.string().min(1, 'La descripción es obligatoria'),
  quantity: z.coerce.number().optional(),
  unit: z.string().optional(),
  unitCost: z.coerce.number().optional(),
});
type ItemForm = z.infer<typeof itemSchema>;

const cancelSchema = z.object({ reason: z.string().min(1, 'El motivo es obligatorio') });
type CancelForm = z.infer<typeof cancelSchema>;

const newSchema = z.object({
  supplierId:   z.string().min(1, 'El proveedor es obligatorio'),
  solicitanteId: z.string().optional(), // trabajador que solicita
  destination:  z.string().min(1, 'El destino es obligatorio'),
  authorizer:   z.string().optional(),
});
type NewForm = z.infer<typeof newSchema>;

export function RequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const isNew = id === 'new';
  // Solicitante seleccionado en el formulario nuevo — se pre-rellena en cada renglón
  const [defaultWorkerId, setDefaultWorkerId] = useState<string>('');

  const [addItemOpen, setAddItemOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [issueOpen, setIssueOpen] = useState(false);

  // Vista previa del PDF
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const pdfFrameRef = useRef<HTMLIFrameElement>(null);

  // Cerrar vista previa con Escape
  useEffect(() => {
    if (!pdfUrl) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePdfPreview();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [pdfUrl]); // eslint-disable-line react-hooks/exhaustive-deps

  // Settings para autorizadores
  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: settingsApi.get,
    staleTime: Infinity,
  });

  // Suppliers y workers para selects
  const { data: suppliers } = useQuery({
    queryKey: ['suppliers-all'],
    queryFn: () => supplierApi.search({ active: true, size: 200 }),
    enabled: isNew,
  });

  const { data: workers } = useQuery({
    queryKey: ['workers-all'],
    queryFn: () => workerApi.search({ active: true, size: 200 }),
    staleTime: 1000 * 60 * 5,
  });

  // Crear nueva solicitud
  const newForm = useForm<NewForm>({ resolver: zodResolver(newSchema) });
  const createMutation = useMutation({
    mutationFn: ({ supplierId, destination, authorizer }: Pick<NewForm, 'supplierId' | 'destination' | 'authorizer'>) =>
      requestApi.create({ supplierId, destination, authorizer }),
    onSuccess: (r) => {
      qc.invalidateQueries({ queryKey: ['requests'] });
      navigate(`/app/requests/${r.id}`);
      toast.success('Borrador creado');
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });

  // Detalle de solicitud existente
  const { data: request, isLoading } = useQuery({
    queryKey: ['request', id],
    queryFn: () => requestApi.getById(id!),
    enabled: !isNew,
  });

  const itemForm = useForm<ItemForm>({ resolver: zodResolver(itemSchema) });
  const cancelForm = useForm<CancelForm>({ resolver: zodResolver(cancelSchema) });

  const addItemMutation = useMutation({
    mutationFn: (data: ItemForm) => requestApi.addItem(id!, {
      ...data,
      workerId: data.workerId || undefined,
    }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['request', id] }); setAddItemOpen(false); itemForm.reset(); toast.success('Renglón agregado'); },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });

  const removeItemMutation = useMutation({
    mutationFn: (itemId: string) => requestApi.removeItem(id!, itemId),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['request', id] }); toast.success('Renglón eliminado'); },
  });

  const issueMutation = useMutation({
    mutationFn: () => requestApi.issue(id!),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['request', id] }); setIssueOpen(false); toast.success('Solicitud emitida'); },
    onError: (e) => { setIssueOpen(false); toast.error(e instanceof ApiError ? e.message : 'Error'); },
  });

  const cancelMutation = useMutation({
    mutationFn: (reason: string) => requestApi.cancel(id!, reason),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['request', id] }); setCancelOpen(false); toast.success('Solicitud cancelada'); },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });

  async function openPdfPreview() {
    setPdfLoading(true);
    try {
      const blob = await requestApi.downloadPdf(id!);
      const url = URL.createObjectURL(blob);
      setPdfUrl(url);
    } catch {
      toast.error('Error al cargar el PDF');
    } finally {
      setPdfLoading(false);
    }
  }

  function closePdfPreview() {
    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    setPdfUrl(null);
  }

  function savePdf() {
    if (!pdfUrl) return;
    const a = document.createElement('a');
    a.href = pdfUrl;
    a.download = `solicitud-${request?.folioFormatted ?? id}.pdf`;
    a.click();
  }

  function printPdf() {
    pdfFrameRef.current?.contentWindow?.print();
  }

  // ---- Pantalla: Nueva solicitud ----
  if (isNew) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/app/requests')} className="text-gray-400 hover:text-gray-700">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-lg font-semibold text-gray-900">Nueva solicitud</h1>
        </div>
        <div className="max-w-lg rounded-lg border border-gray-200 bg-white p-6">
          <form
            onSubmit={newForm.handleSubmit(({ supplierId, destination, authorizer, solicitanteId }) => {
              if (solicitanteId) setDefaultWorkerId(solicitanteId);
              createMutation.mutate({ supplierId, destination, authorizer });
            })}
            className="space-y-4"
          >
            {/* Proveedor */}
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Proveedor</label>
              <select
                {...newForm.register('supplierId')}
                className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
              >
                <option value="">Seleccionar proveedor...</option>
                {suppliers?.content.map(s => (
                  <option key={s.id} value={s.id}>{s.code} — {s.name}</option>
                ))}
              </select>
              {newForm.formState.errors.supplierId && (
                <p className="text-xs text-red-600">{newForm.formState.errors.supplierId.message}</p>
              )}
            </div>

            {/* Solicitante — trabajador que hace la solicitud */}
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Solicitante</label>
              <select
                {...newForm.register('solicitanteId')}
                className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
              >
                <option value="">Seleccionar trabajador...</option>
                {workers?.content.map(w => (
                  <option key={w.id} value={w.id}>
                    {w.name} — {w.workerType}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-400">
                Se usará como trabajador por defecto en los renglones
              </p>
            </div>

            {/* Destino */}
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Destino / Propósito</label>
              <textarea
                {...newForm.register('destination')}
                rows={3}
                className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
                placeholder="Describe el uso de los artículos..."
              />
              {newForm.formState.errors.destination && (
                <p className="text-xs text-red-600">{newForm.formState.errors.destination.message}</p>
              )}
            </div>

            {/* Autoriza — select configurable por variable de entorno */}
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Autoriza</label>
              <select
                {...newForm.register('authorizer')}
                className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
              >
                <option value="">Seleccionar autorizador...</option>
                {(settings?.authorizers ?? []).map(a => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => navigate('/app/requests')}>
                Cancelar
              </Button>
              <Button type="submit" loading={createMutation.isPending}>
                Crear borrador
              </Button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // ---- Loading ----
  if (isLoading) return (
    <div className="space-y-3">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-48 w-full" />
    </div>
  );
  if (!request) return <p className="text-sm text-gray-500">Solicitud no encontrada.</p>;

  const isDraft  = request.status === 'BORRADOR';
  const isIssued = request.status === 'EMITIDA';
  const total    = request.items.reduce((s, i) => s + (i.total ?? 0), 0);

  // ---- Pantalla: Detalle ----
  return (
    <>
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/app/requests')} className="text-gray-400 hover:text-gray-700">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold text-gray-900">
                {request.folioFormatted ? `Folio ${request.folioFormatted}` : 'Borrador'}
              </h1>
              <Badge variant={STATUS_VARIANT[request.status]}>{request.status}</Badge>
            </div>
            <p className="text-xs text-gray-500">{formatDateTime(request.createdAt)}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {isIssued && (
            <Button variant="secondary" size="sm" onClick={openPdfPreview} loading={pdfLoading}>
              <FileDown className="h-4 w-4" />Ver PDF
            </Button>
          )}
          {isDraft && (
            <Button size="sm" onClick={() => setIssueOpen(true)}>
              <Send className="h-4 w-4" />Emitir
            </Button>
          )}
          {(isDraft || isIssued) && (
            <Button variant="secondary" size="sm" onClick={() => setCancelOpen(true)}>
              <XCircle className="h-4 w-4" />Cancelar
            </Button>
          )}
        </div>
      </div>

      {/* Info general */}
      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-xs text-gray-500 uppercase">Destino</dt>
            <dd className="mt-0.5 text-gray-900">{request.destination}</dd>
          </div>
          <div>
            <dt className="text-xs text-gray-500 uppercase">Autoriza</dt>
            <dd className="mt-0.5 text-gray-900">{request.authorizer ?? '—'}</dd>
          </div>
          {request.cancellationReason && (
            <div className="col-span-2">
              <dt className="text-xs text-gray-500 uppercase">Motivo cancelación</dt>
              <dd className="mt-0.5 text-red-600">{request.cancellationReason}</dd>
            </div>
          )}
        </dl>
      </div>

      {/* Renglones */}
      <div className="rounded-lg border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
          <h2 className="text-sm font-medium text-gray-900">
            Renglones ({request.items.length}/8)
          </h2>
          {isDraft && request.items.length < 8 && (
            <Button size="sm" variant="secondary" onClick={() => {
              itemForm.reset({ workerId: defaultWorkerId });
              setAddItemOpen(true);
            }}>
              <Plus className="h-4 w-4" />Agregar
            </Button>
          )}
        </div>

        {!request.items.length ? (
          <p className="p-4 text-sm text-gray-500">
            Sin renglones. Agrega al menos uno antes de emitir.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs font-medium uppercase text-gray-500">
              <tr>
                <th className="px-4 py-2 text-left">#</th>
                <th className="px-4 py-2 text-left">Trabajador</th>
                <th className="px-4 py-2 text-left">Descripción</th>
                <th className="px-4 py-2 text-right">Cant.</th>
                <th className="px-4 py-2 text-left">Unidad</th>
                <th className="px-4 py-2 text-right">C. Unitario</th>
                <th className="px-4 py-2 text-right">Total</th>
                {isDraft && <th className="px-4 py-2" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {request.items.map(item => {
                const worker = workers?.content.find(w => w.id === item.workerId);
                return (
                  <tr key={item.id}>
                    <td className="px-4 py-2 text-gray-500">{item.position}</td>
                    <td className="px-4 py-2 text-gray-600 text-xs">
                      {worker ? worker.name : '—'}
                    </td>
                    <td className="px-4 py-2 text-gray-900">{item.description}</td>
                    <td className="px-4 py-2 text-right text-gray-600">{item.quantity ?? '—'}</td>
                    <td className="px-4 py-2 text-gray-600">{item.unit ?? '—'}</td>
                    <td className="px-4 py-2 text-right text-gray-600">
                      {item.unitCost ? formatCurrency(item.unitCost) : '—'}
                    </td>
                    <td className="px-4 py-2 text-right font-medium text-gray-900">
                      {item.total ? formatCurrency(item.total) : '—'}
                    </td>
                    {isDraft && (
                      <td className="px-4 py-2 text-right">
                        <button
                          onClick={() => removeItemMutation.mutate(item.id)}
                          className="text-gray-300 hover:text-red-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
              {total > 0 && (
                <tr className="border-t-2 border-gray-200 bg-gray-50">
                  <td colSpan={isDraft ? 6 : 5} className="px-4 py-2 text-right text-xs font-medium uppercase text-gray-500">
                    Total general
                  </td>
                  <td className="px-4 py-2 text-right font-semibold text-gray-900">
                    {formatCurrency(total)}
                  </td>
                  {isDraft && <td />}
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Dialog: Agregar renglón */}
      <Dialog
        open={addItemOpen}
        onClose={() => { setAddItemOpen(false); itemForm.reset(); }}
        title="Agregar renglón"
      >
        <form onSubmit={itemForm.handleSubmit(d => addItemMutation.mutate(d))} className="space-y-3">

          {/* Trabajador */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Trabajador (opcional)</label>
            <select
              {...itemForm.register('workerId')}
              className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
            >
              <option value="">Sin trabajador asignado</option>
              {workers?.content.map(w => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.workerType})
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Descripción"
            {...itemForm.register('description')}
            error={itemForm.formState.errors.description?.message}
          />

          <div className="grid grid-cols-3 gap-2">
            <Input label="Cantidad" type="number" step="0.01" {...itemForm.register('quantity')} />
            <Input label="Unidad" placeholder="PZA, GAL..." {...itemForm.register('unit')} />
            <Input label="Costo unitario" type="number" step="0.01" {...itemForm.register('unitCost')} />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="secondary" onClick={() => setAddItemOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" loading={addItemMutation.isPending}>Agregar</Button>
          </div>
        </form>
      </Dialog>

      {/* Dialog: Emitir */}
      <ConfirmDialog
        open={issueOpen}
        onClose={() => setIssueOpen(false)}
        onConfirm={() => issueMutation.mutate()}
        title="Emitir solicitud"
        description="Se asignará un folio consecutivo único. Esta acción no se puede deshacer."
        confirmLabel="Emitir"
        loading={issueMutation.isPending}
      />

      {/* Dialog: Cancelar */}
      <Dialog
        open={cancelOpen}
        onClose={() => { setCancelOpen(false); cancelForm.reset(); }}
        title="Cancelar solicitud"
      >
        <form onSubmit={cancelForm.handleSubmit(d => cancelMutation.mutate(d.reason))} className="space-y-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Motivo de cancelación</label>
            <textarea
              {...cancelForm.register('reason')} rows={3}
              className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
            />
            {cancelForm.formState.errors.reason && (
              <p className="text-xs text-red-600">{cancelForm.formState.errors.reason.message}</p>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setCancelOpen(false)}>Volver</Button>
            <Button type="submit" variant="danger" loading={cancelMutation.isPending}>
              Cancelar solicitud
            </Button>
          </div>
        </form>
      </Dialog>
    </div>

    {/* ---- Vista previa del PDF ---- */}
    {pdfUrl && (
      <div className="fixed inset-0 z-50 flex flex-col bg-black/80">

        {/* Barra superior */}
        <div className="flex items-center justify-between bg-white px-4 py-3 shadow-md">
          <span className="text-sm font-semibold text-gray-900">
            Vista previa — Folio {request?.folioFormatted ?? ''}
          </span>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="secondary" onClick={printPdf}>
              <Printer className="h-4 w-4" />
              Imprimir
            </Button>
            <Button size="sm" variant="secondary" onClick={savePdf}>
              <FileDown className="h-4 w-4" />
              Descargar
            </Button>
            <Button size="sm" variant="ghost" onClick={closePdfPreview}>
              <X className="h-4 w-4" />
              Cerrar
            </Button>
          </div>
        </div>

        {/* PDF en iframe — el navegador lo renderiza con su visor nativo */}
        <iframe
          ref={pdfFrameRef}
          src={pdfUrl}
          title="Vista previa del pedido"
          className="flex-1 w-full border-0"
        />
      </div>
    )}
    </>
  );
}
