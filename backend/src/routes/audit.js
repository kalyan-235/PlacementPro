import { Router } from 'express';
import { allow, auth } from '../middleware.js';
import AuditLog from '../models/AuditLog.js';

const router = Router();
router.use(auth);

router.get('/audit', allow('admin'), async (req, res, next) => {
  try {
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 50));
    const items = await AuditLog.find()
      .populate('actor', 'name email')
      .sort('-createdAt')
      .limit(limit);
    return res.json({ items });
  } catch (error) {
    return next(error);
  }
});

export default router;
