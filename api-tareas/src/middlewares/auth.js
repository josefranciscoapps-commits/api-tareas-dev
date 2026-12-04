import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { HttpError } from '../utils/httpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Exige "Authorization: Bearer <token>". 401 si falta, es inválido o expiró.
export const requireAuth = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new HttpError(401, 'Token no proporcionado');
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    const message = err.name === 'TokenExpiredError' ? 'Token expirado' : 'Token inválido';
    throw new HttpError(401, message);
  }

  // Se consulta el usuario para tener el rol actualizado y saber si sigue existiendo
  const user = await User.findById(payload.sub);
  if (!user) {
    throw new HttpError(401, 'El usuario del token ya no existe');
  }

  req.user = { id: user._id.toString(), role: user.role, email: user.email };
  next();
});

// Exige uno de los roles indicados. 403 si el usuario no lo tiene.
export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) return next(new HttpError(401, 'No autenticado'));
  if (!roles.includes(req.user.role)) {
    return next(new HttpError(403, 'No tienes permisos para esta acción'));
  }
  next();
};
