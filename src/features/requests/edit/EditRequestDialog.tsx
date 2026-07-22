import { useEffect } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog } from '@/shared/ui/dialog/Dialog';
import { Button } from '@/shared/ui/button/Button';
import { SearchableSelect } from '@/shared/ui/form/SearchableSelect';
import type { Request } from '@/entities/request.api';
import type { Supplier } from '@/entities/supplier.api';
import type { Worker } from '@/entities/worker.api';
import { editRequestFullSchema, type EditRequestFullForm } from '../types';

interface Props {
  open:        boolean;
  onClose:     () => void;
  onSubmit:    (data: EditRequestFullForm) => void;
  isPending:   boolean;
  request:     Request;
  authorizers: string[];
  suppliers:   Supplier[];
  workers:     Worker[];
}

export function EditRequestDialog({ open, onClose, onSubmit, isPending, request, authorizers, suppliers, workers }: Props) {
  const { control, register, handleSubmit, reset, formState: { errors } } = useForm<
    z.input<typeof editRequestFullSchema>,
    unknown,
    EditRequestFullForm
  >({
    resolver: zodResolver(editRequestFullSchema),
  });

  const { fields } = useFieldArray({ control, name: 'items' });

  useEffect(() => {
    if (open) {
      reset({
        supplierId:    request.supplierId ?? '',
        solicitanteId: request.solicitanteId ?? '',
        authorizer:    request.authorizer ?? '',
        items: request.items.map(item => ({
          id:          item.id,
          description: item.description,
          quantity:    item.quantity ?? undefined,
          unit:        item.unit ?? '',
          unitCost:    item.unitCost ?? undefined,
        })),
      });
    }
  }, [open, request, reset]);

  return (
    <Dialog open={open} onClose={onClose} title="Editar solicitud">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 max-h-[70vh] overflow-y-auto pr-1">

        <Controller
          control={control}
          name="supplierId"
          render={({ field }) => (
            <SearchableSelect
              label="Proveedor"
              placeholder="Seleccionar proveedor..."
              error={errors.supplierId?.message}
              value={field.value ?? ''}
              onChange={field.onChange}
              options={suppliers.map(s => ({ value: s.id, label: `${s.code} — ${s.name}` }))}
            />
          )}
        />

        <Controller
          control={control}
          name="solicitanteId"
          render={({ field }) => (
            <SearchableSelect
              label="Solicitante"
              placeholder="Seleccionar solicitante..."
              value={field.value ?? ''}
              onChange={field.onChange}
              options={workers.map(w => ({ value: w.id, label: w.name }))}
            />
          )}
        />

        <Controller
          control={control}
          name="authorizer"
          render={({ field }) => (
            <SearchableSelect
              label="Autoriza"
              placeholder="Seleccionar autorizador..."
              value={field.value ?? ''}
              onChange={field.onChange}
              options={authorizers.map(a => ({ value: a, label: a }))}
            />
          )}
        />

        {fields.length > 0 && (
          <div className="space-y-3">
            <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide">Artículos</p>

            {fields.map((field, i) => (
              <div key={field.id} className="rounded-md border border-gray-200 p-3 space-y-2">
                <input type="hidden" {...register(`items.${i}.id`)} />
                <p className="text-xs font-medium text-gray-500">Artículo {i + 1}</p>

                <div className="flex flex-col gap-1">
                  <label htmlFor={`edit-item-${i}-desc`} className="text-xs text-gray-600">Descripción</label>
                  <input id={`edit-item-${i}-desc`} {...register(`items.${i}.description`)}
                    className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
                    placeholder="Descripción del artículo" />
                  {errors.items?.[i]?.description && (
                    <p className="text-xs text-red-600">{errors.items[i]?.description?.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="flex flex-col gap-1">
                    <label htmlFor={`edit-item-${i}-qty`} className="text-xs text-gray-600">Cantidad</label>
                    <input id={`edit-item-${i}-qty`} type="number" step="0.01"
                      {...register(`items.${i}.quantity`)}
                      className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor={`edit-item-${i}-unit`} className="text-xs text-gray-600">Unidad</label>
                    <input id={`edit-item-${i}-unit`} {...register(`items.${i}.unit`)} placeholder="PZA, GAL..."
                      className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor={`edit-item-${i}-cost`} className="text-xs text-gray-600">Costo unitario</label>
                    <input id={`edit-item-${i}-cost`} type="number" step="0.01"
                      {...register(`items.${i}.unitCost`)}
                      className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={isPending}>Guardar</Button>
        </div>
      </form>
    </Dialog>
  );
}
