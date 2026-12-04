import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { HttpError } from '../utils/httpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const SALT_ROUNDS = 10;

const signToken = (user) =>
  jwt.sign({ sub: user._id.toString(), role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  });

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const exists = await User.exists({ email });
  if (exists) {
    throw new HttpError(409, 'Ya existe un usuario con ese email');
  }

  const hashed = await bcrypt.hash(password, SALT_ROUNDS);
  // El rol no se acepta desde el body: todo registro es "user"
  const user = await User.create({ name, email, password: hashed });

  res.status(201).json({
    message: 'Usuario registrado',
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  // Mismo mensaje si no existe o si la contraseña falla, para no revelar qué emails existen
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new HttpError(401, 'Credenciales inválidas');
  }

  const token = signToken(user);

  res.status(200).json({
    message: 'Login correcto',
    token,
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
});

// GET /api/auth/me
export const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  res.status(200).json({ user });
});
