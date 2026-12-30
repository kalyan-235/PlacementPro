import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, maxlength: 160, trim: true },
  message: { type: String, required: true, maxlength: 2000, trim: true },
  audience: { type: String, enum: ['students'], default: 'students' },
}, { timestamps: true });

export default mongoose.models.Announcement
  || mongoose.model('Announcement', announcementSchema);
