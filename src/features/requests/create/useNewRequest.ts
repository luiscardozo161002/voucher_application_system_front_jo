import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { requestApi } from '@/entities/request.api';
import { ApiError } from '@/shared/api/client';
import type { NewRequestForm } from '../types';

export function useNewRequest() {
  const qc = useQueryClient();
  const navigate = useNavigate();

  const create = useMutation({
    mutationFn: (data: NewRequestForm) => requestApi.create({
      supplierId:    data.supplierId,
      solicitanteId: data.solicitanteId || undefined,
      destination:   data.destination,
      authorizer:    data.authorizer,
      items: data.items.map(i => ({
        workerId:    i.workerId || undefined,
        description: i.description,
        quantity:    i.quantity,
        unit:        i.unit,
        unitCost:    i.unitCost,
      })),
    }),
    onSuccess: (r) => {
      qc.invalidateQueries({ queryKey: ['requests'] });
      toast.success(`Solicitud emitida — Folio ${r.folioFormatted}`);
      navigate('/app/requests');
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Error'),
  });

  return { create };
}
