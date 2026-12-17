import 'dotenv/config';
import mongoose from 'mongoose';
import { app } from './app.js';

const PORT = process.env.PORT || 4000;
if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
  console.error('Missing MONGO_URI or JWT_SECRET — copy server/.env.example to server/.env');
  process.exit(1);
}
await mongoose.connect(process.env.MONGO_URI);
app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
