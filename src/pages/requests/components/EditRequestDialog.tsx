import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Dialog } from '@/shared/ui/dialog/Dialog';
import { Button } from '@/shared/ui/button/Button';
import type { Supplier } from '@/entities/supplier.api';
import type { Request } from '@/entities/request.api';
import { requestSchema, type RequestForm } from '../types';

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: RequestForm) => void;
  isPending: boolean;
  request: Request;
  suppliers: Supplier[];
  authorizers: string[];
}

export function EditRequestDialog({ open, onClose, onSubmit, isPending, request, suppliers, authorizers }: Props) {
  const isDraft = request.status === 'BORRADOR';
  const { register, handleSubmit, reset, formState: { errors } } = useForm<RequestForm>({
    resolver: zodResolver(requestSchema),
  });

  useEffect(() => {
    if (open) {
      reset({
        supplierId: request.supplierId ?? '',
        destination: request.destination,
        authorizer: request.authorizer ?? '',
      });
    }
  }, [open, request, reset]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={isDraft ? 'Editar borrador' : 'Editar solicitud emitida'}
    >

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {isDraft && (
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Proveedor</label>
            <select
              {...register('supplierId')}
              className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
            >
              <option value="">Seleccionar proveedor...</option>
              {suppliers.map(s => (
                <option key={s.id} value={s.id}>{s.code} — {s.name}</option>
              ))}
            </select>
            {errors.supplierId && <p className="text-xs text-red-600">{errors.supplierId.message}</p>}
          </div>
        )}

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700">Destino / Propósito</label>
          <textarea
            {...register('destination')}
            rows={3}
            className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
          />
          {errors.destination && <p className="text-xs text-red-600">{errors.destination.message}</p>}
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700">Autoriza</label>
          <select
            {...register('authorizer')}
            className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
          >
            <option value="">Seleccionar autorizador...</option>
            {authorizers.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={isPending}>Guardar</Button>
        </div>
      </form>
    </Dialog>
  );
}
