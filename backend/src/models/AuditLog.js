import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  role: { type: String, required: true },
  method: { type: String, required: true },
  resource: { type: String, required: true },
  statusCode: { type: Number, required: true },
}, { timestamps: true });
auditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 365 * 24 * 60 * 60 });

export default mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);
