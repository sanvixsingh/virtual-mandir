import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  slot: { type: mongoose.Schema.Types.ObjectId, ref: 'AartiSlot', required: true },
}, { timestamps: true });
schema.index({ user: 1, slot: 1 }, { unique: true });

export default mongoose.model('Booking', schema);
