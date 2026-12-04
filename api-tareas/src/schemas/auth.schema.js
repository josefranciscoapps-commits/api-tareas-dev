import { z } from 'zod';

export const registerSchema = z
  .object({
    name: z.string({ required_error: 'El nombre es obligatorio' }).trim().min(2, 'El nombre debe tener al menos 2 caracteres'),
    email: z.string({ required_error: 'El email es obligatorio' }).trim().toLowerCase().email('Email inválido'),
    password: z
      .string({ required_error: 'La contraseña es obligatoria' })
      .min(8, 'La contraseña debe tener al menos 8 caracteres'),
  })
  .strict('No se permiten campos adicionales (por ejemplo, role)');

export const loginSchema = z.object({
  email: z.string({ required_error: 'El email es obligatorio' }).trim().toLowerCase().email('Email inválido'),
  password: z.string({ required_error: 'La contraseña es obligatoria' }).min(1, 'La contraseña es obligatoria'),
});
