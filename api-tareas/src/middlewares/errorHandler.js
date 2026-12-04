import mongoose from 'mongoose';

// Manejador central de errores: siempre responde JSON y nunca muestra la traza
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  // JSON mal formado en el body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido' });
  }

  // Errores propios con código HTTP
  if (err.status && err.status < 500) {
    const body = { error: err.message };
    if (err.details) body.detalles = err.details;
    return res.status(err.status).json(body);
  }

  // Validación de Mongoose (por si algo se escapa de Zod)
  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({
      error: 'Datos inválidos',
      detalles: Object.values(err.errors).map((e) => ({ campo: e.path, mensaje: e.message })),
    });
  }

  // ID con formato inválido
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: `Valor inválido para ${err.path}` });
  }

  // Clave duplicada (ej: email ya registrado)
  if (err.code === 11000) {
    const campo = Object.keys(err.keyValue || {})[0] || 'campo';
    return res.status(409).json({ error: `Ya existe un registro con ese ${campo}` });
  }

  // Cualquier otro error: se registra en consola, pero al cliente no se le da detalle
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
};
