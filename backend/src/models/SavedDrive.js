import mongoose from 'mongoose';

const savedDriveSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  drive: { type: mongoose.Schema.Types.ObjectId, ref: 'Drive', required: true },
}, { timestamps: true });
savedDriveSchema.index({ student: 1, drive: 1 }, { unique: true });

export default mongoose.models.SavedDrive || mongoose.model('SavedDrive', savedDriveSchema);
