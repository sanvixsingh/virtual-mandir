import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 80 },
  body: { type: String, trim: true, maxlength: 600, default: '' },
  active: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.model('Announcement', schema);
