import { HttpError } from '../utils/httpError.js';

const formatIssues = (issues) =>
  issues.map((issue) => ({
    campo: issue.path.join('.') || '(body)',
    mensaje: issue.message,
  }));

// Valida req.body con un esquema de Zod y deja los datos limpios en req.body
export const validateBody = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) {
    return next(new HttpError(400, 'Datos inválidos', formatIssues(result.error.issues)));
  }
  req.body = result.data;
  next();
};

// Valida req.query y deja los datos limpios en req.validatedQuery
export const validateQuery = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.query);
  if (!result.success) {
    return next(new HttpError(400, 'Parámetros de consulta inválidos', formatIssues(result.error.issues)));
  }
  req.validatedQuery = result.data;
  next();
};
