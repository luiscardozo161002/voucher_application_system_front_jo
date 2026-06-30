import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Dialog }       from '@/shared/ui/dialog/Dialog';
import { Button }       from '@/shared/ui/button/Button';
import { FormSelect, FormTextarea } from '@/shared/ui/form';
import type { Supplier } from '@/entities/supplier.api';
import type { Request }  from '@/entities/request.api';
import { requestSchema, type RequestForm } from '../types';

interface Props {
  open:        boolean;
  onClose:     () => void;
  onSubmit:    (data: RequestForm) => void;
  isPending:   boolean;
  request:     Request;
  suppliers:   Supplier[];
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
        supplierId:  request.supplierId ?? '',
        destination: request.destination,
        authorizer:  request.authorizer ?? '',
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
          <FormSelect
            label="Proveedor"
            placeholder="Seleccionar proveedor..."
            error={errors.supplierId?.message}
            {...register('supplierId')}
          >
            {suppliers.map(s => (
              <option key={s.id} value={s.id}>{s.code} — {s.name}</option>
            ))}
          </FormSelect>
        )}

        <FormTextarea
          label="Destino / Propósito"
          rows={3}
          error={errors.destination?.message}
          {...register('destination')}
        />

        <FormSelect
          label="Autoriza"
          placeholder="Seleccionar autorizador..."
          {...register('authorizer')}
        >
          {authorizers.map(a => <option key={a} value={a}>{a}</option>)}
        </FormSelect>

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={isPending}>Guardar</Button>
        </div>
      </form>
    </Dialog>
  );
}
