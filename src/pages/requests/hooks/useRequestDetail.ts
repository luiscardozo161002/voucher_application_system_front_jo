import { useQueryClient, useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { requestApi } from '@/entities/request.api';
import { ApiError } from '@/shared/api/client';
import type { ItemForm, RequestForm } from '../types';

export function useRequestDetail(id: string) {
  const qc = useQueryClient();
  const navigate = useNavigate();

  const invalidateDetail = () => qc.invalidateQueries({ queryKey: ['request', id] });
  const invalidateList   = () => {
    qc.invalidateQueries({ queryKey: ['requests'] });
    qc.invalidateQueries({ queryKey: ['request-stats'] });
    qc.invalidateQueries({ queryKey: ['trash'] });
  };

  const addItem = useMutation({
    mutationFn: (data: ItemForm) =>
      requestApi.addItem(id, { ...data, workerId: data.workerId || undefined }),
    onSuccess: () => { invalidateDetail(); toast.success('Artículo agregado'); },
    onError:   (e) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });

  const updateItem = useMutation({
    mutationFn: ({ itemId, data }: { itemId: string; data: ItemForm }) =>
      requestApi.updateItem(id, itemId, data),
    onSuccess: () => { invalidateDetail(); toast.success('Artículo actualizado'); },
    onError:   (e) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });

  const removeItem = useMutation({
    mutationFn: (itemId: string) => requestApi.removeItem(id, itemId),
    onSuccess: () => { invalidateDetail(); toast.success('Artículo eliminado'); },
    onError:   (e) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });

  const issue = useMutation({
    mutationFn: () => requestApi.issue(id),
    onSuccess: () => { invalidateDetail(); invalidateList(); toast.success('Solicitud emitida'); },
    onError:   (e) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });

  const cancel = useMutation({
    mutationFn: (reason: string) => requestApi.cancel(id, reason),
    onSuccess: () => {
      // Eliminar del cache inmediatamente y redirigir — no esperar re-fetch
      qc.removeQueries({ queryKey: ['request', id] });
      invalidateList();
      toast.success('Solicitud movida a Papelera');
      navigate('/app/requests');
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });

  const update = useMutation({
    mutationFn: (data: Partial<RequestForm>) => requestApi.update(id, data),
    onSuccess: () => { invalidateDetail(); toast.success('Solicitud actualizada'); },
    onError:   (e) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });

  return { addItem, updateItem, removeItem, issue, cancel, update };
}
