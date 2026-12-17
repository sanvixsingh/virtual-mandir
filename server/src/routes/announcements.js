import { Router } from 'express';
import Announcement from '../models/Announcement.js';
import { requireAuth, requireAdmin, httpError } from '../middleware/auth.js';

const r = Router();

r.get('/', async (req, res) => {
  res.json(await Announcement.find({ active: true }).sort({ createdAt: -1 }).limit(20));
});

r.post('/', requireAuth, requireAdmin, async (req, res) => {
  const { title, body } = req.body || {};
  res.status(201).json(await Announcement.create({ title, body }));
});

r.patch('/:id', requireAuth, requireAdmin, async (req, res) => {
  const a = await Announcement.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!a) throw httpError(404, 'Not found');
  res.json(a);
});

r.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  await Announcement.findByIdAndDelete(req.params.id);
  res.status(204).end();
});

export default r;
