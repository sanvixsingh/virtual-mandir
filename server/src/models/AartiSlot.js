import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },   // e.g. "Sandhya aarti"
  startsAt: { type: Date, required: true },
  capacity: { type: Number, default: 50, min: 1 },
}, { timestamps: true });

export default mongoose.model('AartiSlot', schema);
