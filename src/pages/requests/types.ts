import { z } from 'zod';

export const itemSchema = z.object({
  workerId:    z.string().optional(),
  description: z.string().min(1, 'La descripción es obligatoria'),
  quantity:    z.coerce.number().optional(),
  unit:        z.string().optional(),
  unitCost:    z.coerce.number().optional(),
});
export type ItemForm = z.infer<typeof itemSchema>;
export type ItemInput = z.input<typeof itemSchema>;

export const cancelSchema = z.object({
  reason: z.string().default(''),
});
export type CancelForm = z.infer<typeof cancelSchema>;

export const requestSchema = z.object({
  supplierId:    z.string().min(1, 'El proveedor es obligatorio'),
  solicitanteId: z.string().optional(),
  destination:   z.string().min(1, 'El destino es obligatorio'),
  authorizer:    z.string().optional(),
});
export type RequestForm = z.infer<typeof requestSchema>;

export const editItemSchema = z.object({
  id:          z.string(),
  description: z.string().min(1, 'La descripción es obligatoria'),
  quantity:    z.coerce.number().optional(),
  unit:        z.string().optional(),
  unitCost:    z.coerce.number().optional(),
});
export type EditItemForm = z.infer<typeof editItemSchema>;

export const editRequestFullSchema = z.object({
  supplierId:  z.string().optional(),
  destination: z.string().optional(),
  authorizer:  z.string().optional(),
  items:       z.array(editItemSchema),
});
export type EditRequestFullForm = z.infer<typeof editRequestFullSchema>;

/** Schema del formulario de nueva solicitud (con artículos inline). */
export const newRequestSchema = requestSchema.extend({
  items: z.array(itemSchema).min(1, 'Agrega al menos un artículo'),
});
export type NewRequestForm  = z.infer<typeof newRequestSchema>;
export type NewRequestInput = z.input<typeof newRequestSchema>;
