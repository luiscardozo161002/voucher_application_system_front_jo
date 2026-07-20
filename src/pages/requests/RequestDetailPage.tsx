import { useState } from 'react';
import { pdf } from '@react-pdf/renderer';
import { SolicitudPdf } from '@/shared/pdf/SolicitudPdf';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Controller } from 'react-hook-form';
import { toast } from 'sonner';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ApiError } from '@/shared/api/client';
import { ArrowLeft, Plus, FileDown, XCircle, Pencil, Trash2, X } from 'lucide-react';
import { requestApi, type RequestItem } from '@/entities/request.api';
import { supplierApi } from '@/entities/supplier.api';
import { workerApi } from '@/entities/worker.api';
import { settingsApi } from '@/shared/api/settings.api';
import { Button } from '@/shared/ui/button/Button';
import { Badge } from '@/shared/ui/badge/Badge';
import { ConfirmDialog } from '@/shared/ui/dialog/Dialog';
import { Skeleton } from '@/shared/ui/skeleton/Skeleton';
import { formatDateTime, formatCurrency } from '@/shared/lib/formatters';
import { env } from '@/shared/config/env';
import { REQUEST_STATUS_VARIANT, REQUEST_STATUS_LABEL } from '@/shared/constants/requestStatus';
import { newRequestSchema, type NewRequestForm, type NewRequestInput, type EditRequestFullForm } from './types';
import { useRequestDetail } from './hooks/useRequestDetail';
import { ItemDialog } from './components/ItemDialog';
import { EditRequestDialog } from './components/EditRequestDialog';
import { PdfPreview } from './components/PdfPreview';
import { i18n } from '@/shared/i18n';
import { FormSelect, FormTextarea } from '@/shared/ui/form';
import { SearchableSelect } from '@/shared/ui/form/SearchableSelect';



export function RequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isNew = id === 'new';

  // --- UI state ---
  const [addItemOpen, setAddItemOpen] = useState(false);
  const [editItemTarget, setEditItemTarget] = useState<RequestItem | null>(null);
  const [removeItemTarget, setRemoveItemTarget] = useState<RequestItem | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);

  // --- Datos de referencia ---
  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: settingsApi.get,
    staleTime: 1000 * 60 * 5,
  });
  const { data: suppliers } = useQuery({
    queryKey: ['suppliers-all'],
    queryFn: () => supplierApi.search({ active: true, size: 500 }),
    staleTime: 1000 * 60 * 5,
  });
  const { data: workers } = useQuery({
    queryKey: ['workers-all'],
    queryFn: () => workerApi.search({ active: true, size: 500 }),
    staleTime: 1000 * 60 * 5,
  });

  // --- Solicitud existente ---
  const { data: request, isLoading } = useQuery({
    queryKey: ['request', id],
    queryFn: () => requestApi.getById(id!),
    enabled: !isNew,
  });

  // --- Mutations ---
  const mutations = useRequestDetail(id!);
  const qc = useQueryClient();

  // --- Formulario nueva solicitud con artículos inline ---
  const newForm = useForm<NewRequestInput, unknown, NewRequestForm>({
    resolver: zodResolver(newRequestSchema),
    defaultValues: {
      destination: env.defaultDestination ?? '',
      items: [{ workerId: '', description: '', quantity: undefined, unit: '', unitCost: undefined }],
    },
  });
  const { fields, append, remove } = useFieldArray({ control: newForm.control, name: 'items' });

  const createMutation = useMutation({
    mutationFn: (data: NewRequestForm) => requestApi.create({
      supplierId: data.supplierId,
      solicitanteId: data.solicitanteId || undefined,
      destination: data.destination,
      authorizer: data.authorizer,
      items: data.items.map(i => ({ workerId: i.workerId || undefined, description: i.description, quantity: i.quantity, unit: i.unit, unitCost: i.unitCost })),
    }),
    onSuccess: (r) => { qc.invalidateQueries({ queryKey: ['requests'] }); toast.success(`Solicitud emitida — Folio ${r.folioFormatted}`); navigate('/app/requests'); },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });

  // --- Guardar solicitud + artículos en paralelo ---
  async function handleEditSubmit(data: EditRequestFullForm) {
    try {
      await Promise.all([
        requestApi.update(id!, {
          supplierId:  data.supplierId,
          authorizer:  data.authorizer,
          destination: data.destination,
        }),
        ...data.items.map(item =>
          requestApi.updateItem(id!, item.id, {
            description: item.description,
            quantity:    item.quantity,
            unit:        item.unit,
            unitCost:    item.unitCost,
          })
        ),
      ]);
      qc.invalidateQueries({ queryKey: ['request', id] });
      toast.success('Solicitud actualizada');
      setEditOpen(false);
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : 'Error al guardar');
    }
  }

  // --- PDF ---
  async function openPdf() {
    if (!request || !settings) return;
    setPdfLoading(true);
    try {
      const supplier = suppliers?.content.find(s => s.id === request.supplierId);
      const solicitante = workers?.content.find(w => w.id === request.solicitanteId)?.name ?? null;

      const fecha = request.issuedAt
        ? new Date(request.issuedAt).toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' })
        : new Date().toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' });

      const blob = await pdf(
        <SolicitudPdf
          folio={request.folioFormatted ?? String(request.folio ?? '')}
          fecha={fecha}
          proveedor={supplier?.name ?? ''}
          destino={request.destination}
          autorizador={request.authorizer}
          solicitante={solicitante}
          items={request.items.map(item => ({
            description: item.description,
            quantity:    item.quantity,
            unit:        item.unit,
            unitCost:    item.unitCost,
            total:       item.total,
            workerName:  workers?.content.find(w => w.id === item.workerId)?.name ?? null,
          }))}
          empresa={{
            name:       settings.companyName,
            address:    settings.companyAddress,
            cityLine:   settings.companyCityLine,
            postalCode: settings.companyPostalCode,
            rfc:        settings.companyRfc,
            phone:      settings.companyPhone,
            extension:  settings.companyExtension,
          }}
        />
      ).toBlob();

      setPdfUrl(URL.createObjectURL(blob));
    } catch {
      toast.error('Error al generar el PDF');
    } finally {
      setPdfLoading(false);
    }
  }
  function closePdf() {
    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    setPdfUrl(null);
  }

  // ========================================================
  // ---- Pantalla: Nueva solicitud -------------------------
  // ========================================================
  if (isNew) {
    const selItems = newForm.formState.errors.items;
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-700">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-lg font-semibold text-gray-900">Nueva solicitud</h1>
        </div>

        <form onSubmit={newForm.handleSubmit(data => createMutation.mutate(data))}
          className="space-y-4">

          {/* Datos generales */}
          <div className="rounded-lg border border-gray-200 bg-white p-5 space-y-4">
            <h2 className="text-sm font-semibold text-gray-700">Datos generales</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Controller
                control={newForm.control}
                name="supplierId"
                render={({ field }) => (
                  <SearchableSelect
                    label="Proveedor"
                    placeholder="Seleccionar proveedor..."
                    error={newForm.formState.errors.supplierId?.message}
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    options={(suppliers?.content ?? []).map(s => ({
                      value: s.id,
                      label: `${s.code} — ${s.name}`,
                    }))}
                  />
                )}
              />

              <Controller
                control={newForm.control}
                name="solicitanteId"
                render={({ field }) => (
                  <SearchableSelect
                    label="Solicitante"
                    placeholder="Seleccionar trabajador..."
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    options={(workers?.content ?? []).map(w => ({
                      value: w.id,
                      label: `${w.name} — ${w.workerType}`,
                    }))}
                  />
                )}
              />

              <Controller
                control={newForm.control}
                name="authorizer"
                render={({ field }) => (
                  <SearchableSelect
                    label="Autoriza"
                    placeholder="Seleccionar autorizador..."
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    options={(settings?.authorizers ?? []).map(a => ({
                      value: a,
                      label: a,
                    }))}
                  />
                )}
              />
            </div>

            <FormTextarea
              label="Destino / Propósito"
              rows={2}
              error={newForm.formState.errors.destination?.message}
              {...newForm.register('destination')}
            />
          </div>

          {/* Artículos */}
          <div className="rounded-lg border border-gray-200 bg-white">
            <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
              <h2 className="text-sm font-semibold text-gray-700">Artículos ({fields.length}/8)</h2>
              {fields.length < 8 && (
                <button type="button"
                  onClick={() => append({ workerId: '', description: '', quantity: undefined, unit: '', unitCost: undefined })}
                  className="flex items-center gap-1 text-xs text-gray-600 hover:text-gray-900">
                  <Plus className="h-4 w-4" />Agregar artículo
                </button>
              )}
            </div>

            {typeof selItems?.message === 'string' && (
              <p className="px-4 py-2 text-xs text-red-600">{selItems.message}</p>
            )}

            <div className="divide-y divide-gray-100">
              {fields.map((field, i) => (
                <div key={field.id} className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-gray-500">Artículo {i + 1}</span>
                    {fields.length > 1 && (
                      <button type="button" onClick={() => remove(i)} className="flex items-center gap-1.5 p-2 text-sm text--500 border border-gray-400 bg-gray-100 hover:bg-gray-200 rounded-4xl shadow-xl">
                        <X className="h-6 w-6" />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-gray-600">Descripción</label>
                    <input {...newForm.register(`items.${i}.description`)}
                      className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
                      placeholder="Descripción del artículo" />
                    {newForm.formState.errors.items?.[i]?.description && (
                      <p className="text-xs text-red-600">{newForm.formState.errors.items[i]?.description?.message}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="flex flex-col gap-1">
                      <label className="text-xs text-gray-600">Cantidad</label>
                      <input type="number" step="0.01" {...newForm.register(`items.${i}.quantity`)}
                        className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs text-gray-600">Unidad</label>
                      <input {...newForm.register(`items.${i}.unit`)} placeholder="PZA, GAL..."
                        className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs text-gray-600">Costo unitario</label>
                      <input type="number" step="0.01" {...newForm.register(`items.${i}.unitCost`)}
                        className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => navigate('/app/requests')}>Cancelar</Button>
            <Button type="submit" loading={createMutation.isPending}>Emitir solicitud</Button>
          </div>
        </form>
      </div>
    );
  }

  // ========================================================
  // ---- Loading / not found -------------------------------
  // ========================================================
  if (isLoading) return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Skeleton className="h-5 w-5" />
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <Skeleton className="h-3.5 w-40" />
          </div>
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-8 w-24 rounded-md" />
          <Skeleton className="h-8 w-24 rounded-md" />
        </div>
      </div>
      {/* Info card */}
      <div className="rounded-lg border border-gray-200 p-4 space-y-3">
        <div className="grid grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-1">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-4 w-40" />
            </div>
          ))}
        </div>
      </div>
      {/* Items table */}
      <div className="rounded-lg border border-gray-200 overflow-hidden">
        <div className="flex items-center justify-between p-3 border-b border-gray-100">
          <Skeleton className="h-4 w-24" />
        </div>
        <div className="divide-y divide-gray-100">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex gap-4 px-4 py-3">
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
  if (!request) return <p className="text-sm text-gray-500">Solicitud no encontrada.</p>;

  const isDraft = request.status === 'BORRADOR';
  const isIssued = request.status === 'EMITIDA';
  const total = request.items.reduce((s, i) => s + (i.total ?? 0), 0);

  // ========================================================
  // ---- Pantalla: Detalle ---------------------------------
  // ========================================================
  return (
    <>
      <div className="space-y-4">

        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-700">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-semibold text-gray-900">
                  {request.folioFormatted ? `Folio ${request.folioFormatted}` : '—'}
                </h1>
                <Badge variant={REQUEST_STATUS_VARIANT[request.status]}>{REQUEST_STATUS_LABEL[request.status]}</Badge>
              </div>
              <p className="text-xs text-gray-500">{formatDateTime(request.createdAt)}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {isIssued && (
              <Button variant="secondary" size="sm" onClick={openPdf} loading={pdfLoading}>
                <FileDown className="h-4 w-4" />Ver PDF
              </Button>
            )}
            {(isDraft || isIssued) && (
              <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
                <Pencil className="h-4 w-4" />Editar
              </Button>
            )}
            {(isDraft || isIssued) && (
              <Button variant="secondary" size="sm" onClick={() => setCancelOpen(true)}>
                <XCircle className="h-4 w-4" />Eliminar
              </Button>
            )}
          </div>
        </div>

        {/* Info general */}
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

        {/* Articulos */}
        <div className="rounded-lg border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
            <h2 className="text-sm font-medium text-gray-900">{i18n.requests.articles} ({request.items.length}/8)</h2>
            {(isDraft || isIssued) && request.items.length < 8 && (
              <Button size="sm" variant="secondary" onClick={() => setAddItemOpen(true)}>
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
                    {(isDraft || isIssued) && <th className="px-4 py-2 w-10" />}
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
                      {(isDraft || isIssued) && (
                        <td className="px-4 py-2 text-right">
                          <button onClick={() => setRemoveItemTarget(item)}
                            className="text-gray-400 hover:text-red-500" title={i18n.requests.deleteArticle}>
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                  {total > 0 && (
                    <tr className="border-t-2 border-gray-200 bg-gray-50">
                      <td colSpan={(isDraft || isIssued) ? 5 : 4} className="px-4 py-2 text-right text-xs font-medium uppercase text-gray-500">
                        Total general
                      </td>
                      <td className="px-4 py-2 text-right font-semibold text-gray-900">{formatCurrency(total)}</td>
                      {(isDraft || isIssued) && <td />}
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ---- Dialogs ---- */}

        <ItemDialog
          open={addItemOpen}
          onClose={() => setAddItemOpen(false)}
          onSubmit={(data) => { mutations.addItem.mutate(data, { onSuccess: () => setAddItemOpen(false) }); }}
          isPending={mutations.addItem.isPending}
        />

        <ItemDialog
          open={!!editItemTarget}
          onClose={() => setEditItemTarget(null)}
          onSubmit={(data) => {
            mutations.updateItem.mutate(
              { itemId: editItemTarget!.id, data },
              { onSuccess: () => setEditItemTarget(null) },
            );
          }}
          isPending={mutations.updateItem.isPending}
          editTarget={editItemTarget}
        />

        <EditRequestDialog
          open={editOpen}
          onClose={() => setEditOpen(false)}
          onSubmit={handleEditSubmit}
          isPending={false}
          request={request}
          authorizers={settings?.authorizers ?? []}
          suppliers={suppliers?.content ?? []}
        />

        {/* Confirmar eliminar articulo */}
        <ConfirmDialog
          open={!!removeItemTarget}
          onClose={() => setRemoveItemTarget(null)}
          onConfirm={() => {
            mutations.removeItem.mutate(removeItemTarget!.id, {
              onSuccess: () => setRemoveItemTarget(null),
            });
          }}
          title={i18n.requests.deleteArticle}
          description={i18n.requests.deleteArticlePrompt(removeItemTarget?.description)}
          confirmLabel="Eliminar"
          loading={mutations.removeItem.isPending}
        />

        {/* Eliminar solicitud (borrador o emitida) */}
        <ConfirmDialog
          open={cancelOpen}
          onClose={() => setCancelOpen(false)}
          onConfirm={() => {
            const reason = isDraft ? 'Borrador eliminado' : 'Solicitud eliminada';
            mutations.cancel.mutate(reason, { onSuccess: () => setCancelOpen(false) });
          }}
          title="Eliminar solicitud"
          description={
            isDraft
              ? i18n.requests.deleteDraftPrompt
              : i18n.requests.deleteFolioPrompt(request.folioFormatted)
          }
          confirmLabel="Eliminar"
          loading={mutations.cancel.isPending}
        />
      </div>

      {pdfUrl && (
        <PdfPreview
          url={pdfUrl}
          folioFormatted={request.folioFormatted}
          filename={(() => {
            const d = new Date();
            const stamp = `${String(d.getDate()).padStart(2,'0')}-${String(d.getMonth()+1).padStart(2,'0')}-${d.getFullYear()}`;
            return `solicitud-${request.folioFormatted ?? id}-${stamp}.pdf`;
          })()}
          onClose={closePdf}
        />
      )}
    </>
  );
}
