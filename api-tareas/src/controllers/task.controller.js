import mongoose from 'mongoose';
import { Task } from '../models/Task.js';
import { HttpError } from '../utils/httpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const OWNER_FIELDS = 'name email';

// Busca la tarea por id o lanza 404 (también si el id no tiene formato válido)
const findTaskOr404 = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new HttpError(404, 'Tarea no encontrada');
  }
  const task = await Task.findById(id).populate('owner', OWNER_FIELDS);
  if (!task) {
    throw new HttpError(404, 'Tarea no encontrada');
  }
  return task;
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/tasks?status=&priority=&search=&page=&limit=
export const listTasks = asyncHandler(async (req, res) => {
  const { status, priority, search, page, limit } = req.validatedQuery;

  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (search) filter.title = { $regex: escapeRegex(search), $options: 'i' };

  const [items, total] = await Promise.all([
    Task.find(filter)
      .populate('owner', OWNER_FIELDS)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Task.countDocuments(filter),
  ]);

  res.status(200).json({
    total,
    page,
    limit,
    pages: Math.ceil(total / limit),
    items,
  });
});

// GET /api/tasks/:id
export const getTask = asyncHandler(async (req, res) => {
  const task = await findTaskOr404(req.params.id);
  res.status(200).json(task);
});

// POST /api/tasks  (requiere token)
export const createTask = asyncHandler(async (req, res) => {
  const task = await Task.create({ ...req.body, owner: req.user.id });
  await task.populate('owner', OWNER_FIELDS);
  res.status(201).json(task);
});

// PATCH /api/tasks/:id  (requiere token; solo el dueño o un admin)
export const updateTask = asyncHandler(async (req, res) => {
  const task = await findTaskOr404(req.params.id);

  const isOwner = task.owner._id.toString() === req.user.id;
  if (!isOwner && req.user.role !== 'admin') {
    throw new HttpError(403, 'Solo el dueño de la tarea o un admin pueden editarla');
  }

  task.set(req.body);
  await task.save();
  res.status(200).json(task);
});

// DELETE /api/tasks/:id  (requiere token y rol admin)
export const deleteTask = asyncHandler(async (req, res) => {
  const task = await findTaskOr404(req.params.id);
  await task.deleteOne();
  res.status(200).json({ message: 'Tarea eliminada', id: task._id });
});
