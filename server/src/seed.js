// Creates the admin account, a few aarti slots and a welcome announcement.
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import AartiSlot from './models/AartiSlot.js';
import Announcement from './models/Announcement.js';

await mongoose.connect(process.env.MONGO_URI);
const email = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase();
await User.updateOne(
  { email },
  { $setOnInsert: { name: 'Admin', email, role: 'admin', passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD || 'change-me', 10) } },
  { upsert: true },
);

if (!(await AartiSlot.countDocuments())) {
  const slots = [];
  for (let d = 0; d < 3; d++) {
    for (const [title, h, m] of [['Mangala aarti', 6, 30], ['Sandhya aarti', 19, 0]]) {
      const t = new Date(); t.setDate(t.getDate() + d); t.setHours(h, m, 0, 0);
      if (t > new Date()) slots.push({ title, startsAt: t, capacity: 40 });
    }
  }
  await AartiSlot.insertMany(slots);
}
if (!(await Announcement.countDocuments())) {
  await Announcement.create({ title: 'Welcome to the virtual mandir', body: 'Light a diya with your prayer and book a seat for the next aarti.' });
}
console.log('Seeded. Admin:', email);
await mongoose.disconnect();
