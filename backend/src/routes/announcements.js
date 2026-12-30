import { Router } from 'express';
import { allow, auth } from '../middleware.js';
import { User } from '../models.js';
import Announcement from '../models/Announcement.js';
import Notification from '../models/Notification.js';
import { auditMutations } from '../middleware/audit.js';

const router = Router();
router.use(auth, auditMutations);

router.get('/announcements', async (req, res, next) => {
  try {
    const items = await Announcement.find({ audience: 'students' })
      .populate('author', 'name')
      .sort('-createdAt')
      .limit(50);
    return res.json({ items });
  } catch (error) {
    return next(error);
  }
});

router.post('/announcements', allow('admin', 'officer'), async (req, res, next) => {
  try {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    if (!title || !message || title.length > 160 || message.length > 2000) {
      return res.status(400).json({ message: 'A title and message within the allowed length are required' });
    }

    const item = await Announcement.create({
      author: req.user._id,
      title,
      message,
      audience: 'students',
    });
    const recipients = await User.find({ role: 'student', status: 'active' }).distinct('_id');
    await Notification.insertMany(recipients.map(user => ({
      user,
      title,
      message,
      type: 'announcement',
      link: '/announcements',
    })));
    return res.status(201).json({ item, recipientCount: recipients.length });
  } catch (error) {
    return next(error);
  }
});

export default router;
