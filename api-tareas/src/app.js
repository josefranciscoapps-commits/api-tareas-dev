import express from 'express';
import authRoutes from './routes/auth.routes.js';
import taskRoutes from './routes/task.routes.js';
import { notFound } from './middlewares/notFound.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'API de tareas funcionando', docs: 'Ver README.md' });
});

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// El 404 va después de todas las rutas y el manejador de errores al final
app.use(notFound);
app.use(errorHandler);

export default app;
