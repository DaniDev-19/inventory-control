import { z } from 'zod';

export const createProductSchema = z.object({
  code: z.string().min(1).max(250).trim(),
  name: z.string().min(1).max(250).trim(),
  description: z.string().optional().nullable(),
  price: z.number().positive().optional().nullable(),
  cost: z.number().positive().optional().nullable(),
  offerPrice: z.number().positive().optional().nullable(),
  stock: z.number().int().min(0).default(0),
  minStock: z.number().int().min(0).default(0),
  categoryId: z.number().int().positive().optional().nullable(),
  supplierId: z.number().int().positive().optional().nullable(),
  webView: z.boolean().default(true),
});

export const updateProductSchema = createProductSchema.partial();

export const addImageSchema = z.object({
  imageUrl: z.string().url('Debe ser una URL válida'),
  isPrimary: z.boolean().default(false),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type AddImageInput = z.infer<typeof addImageSchema>;
