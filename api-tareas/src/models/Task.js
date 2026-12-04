import mongoose from 'mongoose';

export const TASK_STATUS = ['pendiente', 'en_progreso', 'completada'];
export const TASK_PRIORITY = ['baja', 'media', 'alta'];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'El título es obligatorio'],
      trim: true,
      minlength: 3,
      maxlength: 100,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    status: {
      type: String,
      enum: TASK_STATUS,
      default: 'pendiente',
    },
    priority: {
      type: String,
      enum: TASK_PRIORITY,
      required: [true, 'La prioridad es obligatoria'],
      default: 'media',
    },
    dueDate: {
      type: Date,
    },
    // Relación con la colección de usuarios
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

taskSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export const Task = mongoose.model('Task', taskSchema);
