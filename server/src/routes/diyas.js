import { Router } from 'express';
import Diya from '../models/Diya.js';
import { requireAuth, httpError } from '../middleware/auth.js';
import { slotToPosition } from '../slots.js';

const r = Router();
const shape = (d, viewerId) => ({
  id: d._id,
  name: d.name,
  prayer: d.isPublic || String(d.user) === viewerId ? d.prayer : '',
  isPublic: d.isPublic,
  mine: String(d.user) === viewerId,
  createdAt: d.createdAt,
  ...slotToPosition(d.slot),
});

// Public: every diya in the temple (most recent 400)
r.get('/', async (req, res) => {
  const list = await Diya.find().sort({ createdAt: -1 }).limit(400);
  res.json(list.map((d) => shape(d)));
});

r.get('/mine', requireAuth, async (req, res) => {
  const list = await Diya.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.json(list.map((d) => shape(d, req.user.id)));
});

r.post('/', requireAuth, async (req, res) => {
  const { prayer = '', isPublic = true } = req.body || {};
  const last = await Diya.findOne().sort({ slot: -1 }).select('slot');
  const diya = await Diya.create({ user: req.user.id, name: req.user.name, prayer, isPublic, slot: last ? last.slot + 1 : 0 });
  res.status(201).json(shape(diya, req.user.id));
});

r.patch('/:id', requireAuth, async (req, res) => {
  const diya = await Diya.findById(req.params.id);
  if (!diya) throw httpError(404, 'Diya not found');
  if (String(diya.user) !== req.user.id) throw httpError(403, 'Not your diya');
  if (req.body.prayer !== undefined) diya.prayer = req.body.prayer;
  if (req.body.isPublic !== undefined) diya.isPublic = !!req.body.isPublic;
  await diya.save();
  res.json(shape(diya, req.user.id));
});

r.delete('/:id', requireAuth, async (req, res) => {
  const diya = await Diya.findById(req.params.id);
  if (!diya) throw httpError(404, 'Diya not found');
  if (String(diya.user) !== req.user.id && req.user.role !== 'admin') throw httpError(403, 'Not your diya');
  await diya.deleteOne();
  res.status(204).end();
});

export default r;
