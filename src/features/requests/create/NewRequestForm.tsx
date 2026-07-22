import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Plus, X } from 'lucide-react';
import { env } from '@/shared/config/env';
import { Button } from '@/shared/ui/button/Button';
import { FormTextarea } from '@/shared/ui/form';
import { SearchableSelect } from '@/shared/ui/form/SearchableSelect';
import { newRequestSchema, type NewRequestForm as NRF, type NewRequestInput } from '../types';
import { useNewRequest } from './useNewRequest';
import { useNavigate } from 'react-router-dom';

interface Props {
  suppliers: Array<{ id: string; code: string; name: string }>;
  workers:   Array<{ id: string; name: string; workerType: string }>;
  authorizers: string[];
}

export function NewRequestForm({ suppliers, workers, authorizers }: Props) {
  const navigate = useNavigate();
  const { create } = useNewRequest();

  const form = useForm<NewRequestInput, unknown, NRF>({
    resolver: zodResolver(newRequestSchema),
    defaultValues: {
      destination: env.defaultDestination ?? '',
      items: [{ workerId: '', description: '', quantity: undefined, unit: '', unitCost: undefined }],
    },
  });
  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'items' });
  const selItems = form.formState.errors.items;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button type="button" aria-label="Volver" onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-700">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-semibold text-gray-900">Nueva solicitud</h1>
      </div>

      <form onSubmit={form.handleSubmit(data => create.mutate(data))} className="space-y-4">

        <div className="rounded-lg border border-gray-200 bg-white p-5 space-y-4">
          <h2 className="text-sm font-semibold text-gray-700">Datos generales</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Controller
              control={form.control}
              name="supplierId"
              render={({ field }) => (
                <SearchableSelect
                  label="Proveedor"
                  placeholder="Seleccionar proveedor..."
                  error={form.formState.errors.supplierId?.message}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                  options={suppliers.map(s => ({ value: s.id, label: `${s.code} — ${s.name}` }))}
                />
              )}
            />
            <Controller
              control={form.control}
              name="solicitanteId"
              render={({ field }) => (
                <SearchableSelect
                  label="Solicitante"
                  placeholder="Seleccionar trabajador..."
                  value={field.value ?? ''}
                  onChange={field.onChange}
                  options={workers.map(w => ({ value: w.id, label: `${w.name} — ${w.workerType}` }))}
                />
              )}
            />
            <Controller
              control={form.control}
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
          </div>

          <FormTextarea
            label="Destino / Propósito"
            rows={2}
            error={form.formState.errors.destination?.message}
            {...form.register('destination')}
          />
        </div>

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
                    <button type="button" aria-label="Eliminar artículo" onClick={() => remove(i)}
                      className="flex items-center gap-1.5 p-2 text-sm border border-gray-400 bg-gray-100 hover:bg-gray-200 rounded-4xl shadow-xl">
                      <X className="h-6 w-6" />
                    </button>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor={`new-item-${i}-desc`} className="text-xs text-gray-600">Descripción</label>
                  <input id={`new-item-${i}-desc`} {...form.register(`items.${i}.description`)}
                    className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
                    placeholder="Descripción del artículo" />
                  {form.formState.errors.items?.[i]?.description && (
                    <p className="text-xs text-red-600">{form.formState.errors.items[i]?.description?.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="flex flex-col gap-1">
                    <label htmlFor={`new-item-${i}-qty`} className="text-xs text-gray-600">Cantidad</label>
                    <input id={`new-item-${i}-qty`} type="number" step="0.01" {...form.register(`items.${i}.quantity`)}
                      className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor={`new-item-${i}-unit`} className="text-xs text-gray-600">Unidad</label>
                    <input id={`new-item-${i}-unit`} {...form.register(`items.${i}.unit`)} placeholder="PZA, GAL..."
                      className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor={`new-item-${i}-cost`} className="text-xs text-gray-600">Costo unitario</label>
                    <input id={`new-item-${i}-cost`} type="number" step="0.01" {...form.register(`items.${i}.unitCost`)}
                      className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => navigate('/app/requests')}>Cancelar</Button>
          <Button type="submit" loading={create.isPending}>Emitir solicitud</Button>
        </div>
      </form>
    </div>
  );
}
