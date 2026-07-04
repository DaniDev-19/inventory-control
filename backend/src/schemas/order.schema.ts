import { z } from 'zod';

const orderItemSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().min(1, 'La cantidad debe ser al menos 1'),
  price: z.number().positive().optional().nullable(),
});

export const createOrderSchema = z.object({
  type: z.enum(['ENTRADA', 'SALIDA']),
  departmentId: z.number().int().positive().optional().nullable(),
  supplierId: z.number().int().positive().optional().nullable(),
  items: z
    .array(orderItemSchema)
    .min(1, 'La orden debe tener al menos un artículo'),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export const adjustStockSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().min(1),
  type: z.enum(['ENTRADA', 'SALIDA', 'AJUSTE']),
  concept: z.string().min(1).max(100).trim(),
  reference: z.string().max(50).optional().nullable(),
  departmentId: z.number().int().positive().optional().nullable(),
});

export type AdjustStockInput = z.infer<typeof adjustStockSchema>;
