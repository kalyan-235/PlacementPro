import AuditLog from '../models/AuditLog.js';
import { notifyForMutation } from '../services/notificationService.js';

export function auditMutations(req, res, next) {
  if (!['POST', 'PATCH', 'PUT', 'DELETE'].includes(req.method)) return next();

  const sendJson = res.json.bind(res);
  res.json = payload => {
    if (res.statusCode < 400 && req.user) {
      AuditLog.create({
        actor: req.user._id,
        role: req.user.role,
        method: req.method,
        resource: req.path,
        statusCode: res.statusCode,
      }).catch(error => console.error('Failed to persist audit event', error));
      notifyForMutation(req, payload)
        .catch(error => console.error('Failed to create placement notification', error));
    }
    return sendJson(payload);
  };
  return next();
}
