import { Router } from 'express';
import AartiSlot from '../models/AartiSlot.js';
import Booking from '../models/Booking.js';
import { requireAuth, requireAdmin, httpError } from '../middleware/auth.js';

const r = Router();

// Public: upcoming slots with how many seats are taken
r.get('/slots', async (req, res) => {
  const slots = await AartiSlot.find({ startsAt: { $gte: new Date(Date.now() - 3600e3) } }).sort({ startsAt: 1 }).limit(50);
  const counts = await Booking.aggregate([{ $match: { slot: { $in: slots.map((s) => s._id) } } }, { $group: { _id: '$slot', n: { $sum: 1 } } }]);
  const by = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
  res.json(slots.map((s) => ({ id: s._id, title: s.title, startsAt: s.startsAt, capacity: s.capacity, booked: by[String(s._id)] || 0 })));
});

r.post('/slots', requireAuth, requireAdmin, async (req, res) => {
  const { title, startsAt, capacity } = req.body || {};
  const slot = await AartiSlot.create({ title, startsAt, capacity });
  res.status(201).json(slot);
});

r.delete('/slots/:id', requireAuth, requireAdmin, async (req, res) => {
  await Booking.deleteMany({ slot: req.params.id });
  await AartiSlot.findByIdAndDelete(req.params.id);
  res.status(204).end();
});

r.post('/slots/:id/book', requireAuth, async (req, res) => {
  const slot = await AartiSlot.findById(req.params.id);
  if (!slot) throw httpError(404, 'Slot not found');
  if (slot.startsAt < new Date()) throw httpError(400, 'This aarti has already started');
  if ((await Booking.countDocuments({ slot: slot._id })) >= slot.capacity) throw httpError(409, 'This slot is full');
  const booking = await Booking.create({ user: req.user.id, slot: slot._id });
  res.status(201).json(booking);
});

r.delete('/slots/:id/book', requireAuth, async (req, res) => {
  await Booking.deleteOne({ user: req.user.id, slot: req.params.id });
  res.status(204).end();
});

r.get('/bookings/mine', requireAuth, async (req, res) => {
  const list = await Booking.find({ user: req.user.id }).populate('slot').sort({ createdAt: -1 });
  res.json(list.filter((b) => b.slot).map((b) => ({ id: b._id, slotId: b.slot._id, title: b.slot.title, startsAt: b.slot.startsAt })));
});

export default r;
