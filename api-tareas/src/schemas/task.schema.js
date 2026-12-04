import { z } from 'zod';
import { TASK_STATUS, TASK_PRIORITY } from '../models/Task.js';

const baseTask = {
  title: z.string({ required_error: 'El título es obligatorio' }).trim().min(3, 'El título debe tener al menos 3 caracteres').max(100),
  description: z.string().trim().max(500).optional(),
  status: z.enum(TASK_STATUS, { errorMap: () => ({ message: `status debe ser: ${TASK_STATUS.join(', ')}` }) }).optional(),
  priority: z.enum(TASK_PRIORITY, { errorMap: () => ({ message: `priority debe ser: ${TASK_PRIORITY.join(', ')}` }) }).optional(),
  dueDate: z.coerce.date({ errorMap: () => ({ message: 'dueDate debe ser una fecha válida (ej: 2026-12-15)' }) }).optional(),
};

// Crear: title obligatorio, el resto opcional. owner lo pone el servidor desde el token.
export const createTaskSchema = z.object(baseTask).strict();

// Editar: todo opcional, pero al menos un campo
export const updateTaskSchema = z
  .object(baseTask)
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, { message: 'Envía al menos un campo para actualizar' });

// Filtros del listado (query params)
export const listTasksQuerySchema = z.object({
  status: z.enum(TASK_STATUS).optional(),
  priority: z.enum(TASK_PRIORITY).optional(),
  search: z.string().trim().min(1).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});
