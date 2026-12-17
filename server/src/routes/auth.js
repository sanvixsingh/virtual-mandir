import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { sign, requireAuth, httpError } from '../middleware/auth.js';

const r = Router();

r.post('/register', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password) throw httpError(400, 'Name, email and password are required');
  if (password.length < 6) throw httpError(400, 'Password must be at least 6 characters');
  if (await User.exists({ email: email.toLowerCase() })) throw httpError(409, 'That email is already registered');
  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 10) });
  res.status(201).json({ token: sign(user), user: user.toPublic() });
});

r.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  const user = email && (await User.findOne({ email: email.toLowerCase() }));
  if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) throw httpError(401, 'Wrong email or password');
  res.json({ token: sign(user), user: user.toPublic() });
});

r.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) throw httpError(404, 'User not found');
  res.json({ user: user.toPublic() });
});

export default r;
