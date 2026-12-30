import { Router } from 'express';
import { auth } from '../middleware.js';
import Notification from '../models/Notification.js';

const router = Router();
router.use(auth);

router.get('/notifications', async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const [items, unread] = await Promise.all([
      Notification.find({ user: req.user._id })
        .sort('-createdAt')
        .skip((page - 1) * limit)
        .limit(limit),
      Notification.countDocuments({ user: req.user._id, readAt: null }),
    ]);
    return res.json({ items, unread, page, limit });
  } catch (error) {
    return next(error);
  }
});

router.patch('/notifications/:id/read', async (req, res, next) => {
  try {
    const item = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $set: { readAt: new Date() } },
      { new: true },
    );
    if (!item) return res.status(404).json({ message: 'Notification not found' });
    return res.json({ item });
  } catch (error) {
    return next(error);
  }
});

router.patch('/notifications/read-all', async (req, res, next) => {
  try {
    const result = await Notification.updateMany(
      { user: req.user._id, readAt: null },
      { $set: { readAt: new Date() } },
    );
    return res.json({ updated: result.modifiedCount });
  } catch (error) {
    return next(error);
  }
});

export default router;
