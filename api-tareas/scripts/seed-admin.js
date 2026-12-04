// Crea (o promueve) el usuario administrador definido en .env
// Uso: npm run seed:admin
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from '../src/models/User.js';

const { MONGODB_URI, ADMIN_NAME = 'Administrador', ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

if (!MONGODB_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error('Define MONGODB_URI, ADMIN_EMAIL y ADMIN_PASSWORD en tu .env');
  process.exit(1);
}

try {
  await mongoose.connect(MONGODB_URI);
  const email = ADMIN_EMAIL.toLowerCase().trim();
  const existing = await User.findOne({ email });

  if (existing) {
    existing.role = 'admin';
    await existing.save();
    console.log(`El usuario ${email} ya existía: ahora es admin`);
  } else {
    const password = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await User.create({ name: ADMIN_NAME, email, password, role: 'admin' });
    console.log(`Admin creado: ${email}`);
  }
} catch (err) {
  console.error('Error creando el admin:', err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
