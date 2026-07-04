import { z } from 'zod';

const baseUser = {
  username: z.string().min(3).max(50).trim(),
  email: z.string().email().optional().nullable(),
  name: z.string().max(100).optional().nullable(),
  role: z.enum(['ADMIN', 'USER']).default('USER'),
};

export const createUserSchema = z.object({
  ...baseUser,
  password: z.string().min(6, 'La contraseña debe tener mínimo 6 caracteres'),
});

export const updateUserSchema = z.object({
  email: z.string().email().optional().nullable(),
  name: z.string().max(100).optional().nullable(),
  role: z.enum(['ADMIN', 'USER']).optional(),
  password: z.string().min(6).optional(),
});

export const updateStatusSchema = z.object({
  status: z.boolean(),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
