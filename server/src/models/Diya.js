import mongoose from 'mongoose';

// A diya a visitor lights with a prayer. `slot` decides where it sits in the courtyard.
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  prayer: { type: String, trim: true, maxlength: 140, default: '' },
  isPublic: { type: Boolean, default: true },
  slot: { type: Number, required: true, unique: true },
}, { timestamps: true });

export default mongoose.model('Diya', schema);
