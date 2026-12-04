import { Router } from 'express';
import {
  listTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
} from '../controllers/task.controller.js';
import { validateBody, validateQuery } from '../middlewares/validate.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { createTaskSchema, updateTaskSchema, listTasksQuerySchema } from '../schemas/task.schema.js';

const router = Router();

// Públicas
router.get('/', validateQuery(listTasksQuerySchema), listTasks);
router.get('/:id', getTask);

// Requieren token
router.post('/', requireAuth, validateBody(createTaskSchema), createTask);
router.patch('/:id', requireAuth, validateBody(updateTaskSchema), updateTask);
router.put('/:id', requireAuth, validateBody(updateTaskSchema), updateTask);

// Requiere token y rol admin
router.delete('/:id', requireAuth, requireRole('admin'), deleteTask);

export default router;
