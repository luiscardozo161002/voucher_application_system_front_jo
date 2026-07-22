import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, FileDown, XCircle, Pencil } from 'lucide-react';
import { requestApi, type RequestItem } from '@/entities/request.api';
import { settingsApi } from '@/shared/api/settings.api';
import { Button } from '@/shared/ui/button/Button';
import { Badge } from '@/shared/ui/badge/Badge';
import { ConfirmDialog } from '@/shared/ui/dialog/Dialog';
import { formatDateTime } from '@/shared/lib/formatters';
import { REQUEST_STATUS_VARIANT, REQUEST_STATUS_LABEL } from '@/shared/constants/requestStatus';
import { NewRequestForm } from '@/features/requests/create/NewRequestForm';
import { EditRequestDialog } from '@/features/requests/edit/EditRequestDialog';
import { ItemDialog } from '@/features/requests/edit/ItemDialog';
import { useEditRequest } from '@/features/requests/edit/useEditRequest';
import { useAllSuppliers } from '@/features/suppliers/useSuppliers';
import { useAllWorkers } from '@/features/workers/useWorkers';
import { RequestDetailSkeleton } from './components/RequestDetailSkeleton';
import { RequestDetailBody } from './components/RequestDetailBody';
import { PdfPreview } from './components/PdfPreview';
import { i18n } from '@/shared/i18n';

export function RequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isNew = id === 'new';

  const [addItemOpen, setAddItemOpen]         = useState(false);
  const [removeItemTarget, setRemoveItemTarget] = useState<RequestItem | null>(null);
  const [editOpen, setEditOpen]               = useState(false);
  const [cancelOpen, setCancelOpen]           = useState(false);
  const [pdfUrl, setPdfUrl]                   = useState<string | null>(null);
  const [pdfLoading, setPdfLoading]           = useState(false);

  const { data: settings }   = useQuery({ queryKey: ['settings'],      queryFn: settingsApi.get,                                           staleTime: 1000 * 60 * 5 });
  const { data: suppliers }  = useAllSuppliers();
  const { data: workers }    = useAllWorkers();
  const { data: request, isLoading } = useQuery({
    queryKey: ['request', id],
    queryFn:  () => requestApi.getById(id!),
    enabled:  !isNew,
  });

  const { addItem, removeItem, cancel, saveEdits } = useEditRequest(id!);

  if (isNew) {
    return (
      <NewRequestForm
        suppliers={suppliers?.content ?? []}
        workers={workers?.content ?? []}
        authorizers={settings?.authorizers ?? []}
      />
    );
  }

  async function handleEditSubmit(data: Parameters<typeof saveEdits>[0]) {
    try {
      await saveEdits(data);
      setEditOpen(false);
      if (pdfUrl) {
        closePdf();
      }
    } catch (e) {
      const { toast } = await import('sonner');
      toast.error(e instanceof Error ? e.message : 'Error al guardar');
    }
  }

  async function openPdf() {
    if (!request || !settings) return;
    setPdfLoading(true);
    try {
      const supplier   = suppliers?.content.find(s => s.id === request.supplierId);
      const solicitante = workers?.content.find(w => w.id === request.solicitanteId)?.name ?? null;
      const fecha = request.issuedAt
        ? new Date(request.issuedAt).toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' })
        : new Date().toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' });

      const [{ pdf }, { SolicitudPdf }] = await Promise.all([
        import('@react-pdf/renderer'),
        import('@/shared/pdf/SolicitudPdf'),
      ]);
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
      const { toast } = await import('sonner');
      toast.error('Error al generar el PDF');
    } finally {
      setPdfLoading(false);
    }
  }

  function closePdf() {
    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    setPdfUrl(null);
  }

  if (isLoading) return <RequestDetailSkeleton />;
  if (!request)  return <p className="text-sm text-gray-500">Solicitud no encontrada.</p>;

  const isIssued = request.status === 'EMITIDA';
  const total    = request.items.reduce((s, i) => s + (i.total ?? 0), 0);

  return (
    <>
      <div className="space-y-4">

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Volver" onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-700">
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
            {isIssued && (
              <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
                <Pencil className="h-4 w-4" />Editar
              </Button>
            )}
            {isIssued && (
              <Button variant="secondary" size="sm" onClick={() => setCancelOpen(true)}>
                <XCircle className="h-4 w-4" />Eliminar
              </Button>
            )}
          </div>
        </div>

        <RequestDetailBody
          request={request}

          isIssued={isIssued}
          total={total}
          onAddItem={() => setAddItemOpen(true)}
          onRemoveItem={setRemoveItemTarget}
        />

        <ItemDialog
          open={addItemOpen}
          onClose={() => setAddItemOpen(false)}
          onSubmit={(data) => addItem.mutate(data, { onSuccess: () => setAddItemOpen(false) })}
          isPending={addItem.isPending}
        />

        <EditRequestDialog
          open={editOpen}
          onClose={() => setEditOpen(false)}
          onSubmit={handleEditSubmit}
          isPending={false}
          request={request}
          authorizers={settings?.authorizers ?? []}
          suppliers={suppliers?.content ?? []}
          workers={workers?.content ?? []}
        />

        <ConfirmDialog
          open={!!removeItemTarget}
          onClose={() => setRemoveItemTarget(null)}
          onConfirm={() => removeItem.mutate(removeItemTarget!.id, { onSuccess: () => setRemoveItemTarget(null) })}
          title={i18n.requests.deleteArticle}
          description={i18n.requests.deleteArticlePrompt(removeItemTarget?.description)}
          confirmLabel="Eliminar"
          loading={removeItem.isPending}
        />

        <ConfirmDialog
          open={cancelOpen}
          onClose={() => setCancelOpen(false)}
          onConfirm={() => {
            const reason = 'Solicitud eliminada';
            cancel.mutate(reason, { onSuccess: () => setCancelOpen(false) });
          }}
          title="Eliminar solicitud"
          description={i18n.requests.deleteFolioPrompt(request.folioFormatted)}
          confirmLabel="Eliminar"
          loading={cancel.isPending}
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
