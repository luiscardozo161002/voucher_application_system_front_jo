import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { requestApi } from '@/entities/request.api';
import { ApiError } from '@/shared/api/client';
import type { ItemForm, EditRequestFullForm } from '../types';

export function useEditRequest(id: string) {
  const qc = useQueryClient();
  const navigate = useNavigate();

  async function invalidateDetail() {
    await qc.invalidateQueries({ queryKey: ['request', id] });
  }
  function invalidateList() {
    qc.invalidateQueries({ queryKey: ['requests'] });
    qc.invalidateQueries({ queryKey: ['request-stats'] });
    qc.invalidateQueries({ queryKey: ['trash'] });
  }

  const addItem = useMutation({
    mutationFn: (data: ItemForm) =>
      requestApi.addItem(id, { ...data, workerId: data.workerId || undefined }),
    onSuccess: () => { invalidateDetail(); toast.success('Artículo agregado'); },
    onError:   (e) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });

  const removeItem = useMutation({
    mutationFn: (itemId: string) => requestApi.removeItem(id, itemId),
    onSuccess: () => { invalidateDetail(); toast.success('Artículo eliminado'); },
    onError:   (e) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });

  const cancel = useMutation({
    mutationFn: (reason: string) => requestApi.cancel(id, reason),
    onSuccess: () => {
      qc.removeQueries({ queryKey: ['request', id] });
      invalidateList();
      toast.success('Solicitud movida a Papelera');
      navigate('/app/requests');
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });

  async function saveEdits(data: EditRequestFullForm): Promise<void> {
    await requestApi.update(id, {
      supplierId:    data.supplierId,
      solicitanteId: data.solicitanteId || null,
      authorizer:    data.authorizer,
      destination:   data.destination,
    });
    for (const item of data.items) {
      await requestApi.updateItem(id, item.id, {
        description: item.description,
        quantity:    item.quantity,
        unit:        item.unit,
        unitCost:    item.unitCost,
      });
    }
    await invalidateDetail();
    toast.success('Solicitud actualizada');
  }

  return { addItem, removeItem, cancel, saveEdits };
}
