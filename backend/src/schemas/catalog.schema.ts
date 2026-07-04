import { z } from 'zod';

// Shared for categories, suppliers, and departments
const catalogBase = {
  name: z.string().min(1).max(250).trim(),
  description: z.string().max(1000).optional().nullable(),
};

export const createCatalogSchema = z.object(catalogBase);
export const updateCatalogSchema = z.object(catalogBase).partial();

export type CreateCatalogInput = z.infer<typeof createCatalogSchema>;
export type UpdateCatalogInput = z.infer<typeof updateCatalogSchema>;
