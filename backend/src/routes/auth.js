import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import { User, Student } from '../models.js';
import { auth } from '../middleware.js';
import { auditMutations } from '../middleware/audit.js';
import { getJwtSecret } from '../config/security.js';

const router = Router();
const safeUser = user => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  status: user.status,
  company: user.company,
});
const createToken = user => jwt.sign(
  { id: user._id, tokenVersion: user.tokenVersion || 0 },
  getJwtSecret(),
  { expiresIn: '1d' },
);
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Try again later.' },
});
const registrationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many registration attempts. Try again later.' },
});

router.post('/register', registrationLimiter, async (req, res, next) => {
  try {
    const { name, password } = req.body || {};
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (
      typeof name !== 'string' ||
      !name.trim() ||
      !email ||
      typeof password !== 'string' ||
      password.length < 8
    ) {
      return res.status(400).json({
        message: 'Name, email and password (8+ characters) are required',
      });
    }

    const user = await User.create({
      name: name.trim(),
      email,
      passwordHash: await bcrypt.hash(password, 12),
      role: 'student',
    });
    try {
      await Student.create({ user: user._id });
    } catch (error) {
      await User.findByIdAndDelete(user._id);
      throw error;
    }

    return res.status(201).json({
      token: createToken(user),
      user: safeUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }
    return next(error);
  }
});

router.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const user = await User.findOne({ email });
    if (!user || !await bcrypt.compare(password, user.passwordHash)) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (user.status !== 'active') {
      return res.status(403).json({ message: 'Account inactive' });
    }
    return res.json({ token: createToken(user), user: safeUser(user) });
  } catch (error) {
    return next(error);
  }
});

router.get('/me', auth, (req, res) => res.json({ user: safeUser(req.user) }));

router.patch('/password', auth, auditMutations, async (req, res, next) => {
  try {
    const currentPassword = req.body?.currentPassword;
    const newPassword = req.body?.newPassword;
    if (
      typeof currentPassword !== 'string' ||
      typeof newPassword !== 'string' ||
      newPassword.length < 8
    ) {
      return res.status(400).json({
        message: 'Current password and a new password (8+ characters) are required',
      });
    }
    const user = await User.findById(req.user._id);
    if (!await bcrypt.compare(currentPassword, user.passwordHash)) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }
    user.passwordHash = await bcrypt.hash(newPassword, 12);
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();
    return res.json({ message: 'Password updated successfully' });
  } catch (error) {
    return next(error);
  }
});

export default router;
