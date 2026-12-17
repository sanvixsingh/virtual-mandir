import { Router } from 'express';
import User from '../models/User.js';
import Diya from '../models/Diya.js';
import Booking from '../models/Booking.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const r = Router();
r.use(requireAuth, requireAdmin);

r.get('/stats', async (req, res) => {
  const [users, diyas, bookings] = await Promise.all([User.countDocuments(), Diya.countDocuments(), Booking.countDocuments()]);
  res.json({ users, diyas, bookings });
});

export default r;
