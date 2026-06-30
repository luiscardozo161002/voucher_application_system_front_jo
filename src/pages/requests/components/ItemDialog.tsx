import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Dialog } from '@/shared/ui/dialog/Dialog';
import { Input } from '@/shared/ui/input/Input';
import { Button } from '@/shared/ui/button/Button';
import type { RequestItem } from '@/entities/request.api';
import { itemSchema, type ItemForm, type ItemInput } from '../types';
import { i18n } from '@/shared/i18n';

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: ItemForm) => void;
  isPending: boolean;
  /** Si se pasa, estamos editando; si no, agregando */
  editTarget?: RequestItem | null;
}

export function ItemDialog({ open, onClose, onSubmit, isPending, editTarget }: Props) {
  const isEditing = !!editTarget;
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ItemInput, any, ItemForm>({
    resolver: zodResolver(itemSchema),
  });

  useEffect(() => {
    if (!open) return;
    if (editTarget) {
      reset({
        workerId:    editTarget.workerId ?? '',
        description: editTarget.description,
        quantity:    editTarget.quantity ?? undefined,
        unit:        editTarget.unit ?? '',
        unitCost:    editTarget.unitCost ?? undefined,
      });
    } else {
      reset({ workerId: '' });
    }
  }, [open, editTarget, reset]);

  function handleClose() {
    reset();
    onClose();
  }

  return (
    <Dialog open={open} onClose={handleClose} title={isEditing ? i18n.requests.editArticle : i18n.requests.addArticle}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <input type="hidden" {...register('workerId')} />
        <Input
          label={i18n.requests.description}
          {...register('description')}
          error={errors.description?.message}
        />

        <div className="grid grid-cols-3 gap-2">
          <Input label="Cantidad"      type="number" step="0.01" {...register('quantity')} />
          <Input label="Unidad"        placeholder="PZA, GAL..." {...register('unit')} />
          <Input label="Costo unitario" type="number" step="0.01" {...register('unitCost')} />
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="secondary" onClick={handleClose}>Cancelar</Button>
          <Button type="submit" loading={isPending}>
            {isEditing ? 'Guardar' : 'Agregar'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
