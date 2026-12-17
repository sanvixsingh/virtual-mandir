import express from 'express';
import cors from 'cors';
import auth from './routes/auth.js';
import diyas from './routes/diyas.js';
import aarti from './routes/aarti.js';
import announcements from './routes/announcements.js';
import admin from './routes/admin.js';

export const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true }));
app.use(express.json({ limit: '50kb' }));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', auth);
app.use('/api/diyas', diyas);
app.use('/api/aarti', aarti);
app.use('/api/announcements', announcements);
app.use('/api/admin', admin);

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') return res.status(400).json({ error: err.message });
  if (err.code === 11000) return res.status(409).json({ error: 'Already exists' });
  if (err.name === 'CastError') return res.status(400).json({ error: 'Bad id' });
  if (!err.status) console.error(err);
  res.status(err.status || 500).json({ error: err.status ? err.message : 'Server error' });
});
