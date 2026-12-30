import { Router } from 'express';
import mongoose from 'mongoose';
import { allow, auth } from '../middleware.js';
import { auditMutations } from '../middleware/audit.js';
import { Application, Drive, Student } from '../models.js';
import SavedDrive from '../models/SavedDrive.js';
import { notifyApplicationStudent } from '../services/notificationService.js';

const router = Router();
router.use(auth, auditMutations);

router.get('/saved-drives', allow('student'), async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    const items = student
      ? await SavedDrive.find({ student: student._id }).populate({
        path: 'drive',
        populate: { path: 'company' },
      }).sort('-createdAt')
      : [];
    return res.json({ items });
  } catch (error) {
    return next(error);
  }
});

router.post('/saved-drives/:driveId', allow('student'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.driveId)) {
      return res.status(400).json({ message: 'Invalid drive ID' });
    }
    const [student, drive] = await Promise.all([
      Student.findOne({ user: req.user._id }),
      Drive.findOne({ _id: req.params.driveId, status: 'open' }),
    ]);
    if (!student) return res.status(404).json({ message: 'Student profile not found' });
    if (!drive) return res.status(404).json({ message: 'Open drive not found' });
    const item = await SavedDrive.findOneAndUpdate(
      { student: student._id, drive: drive._id },
      { $setOnInsert: { student: student._id, drive: drive._id } },
      { new: true, upsert: true, runValidators: true },
    );
    return res.status(201).json({ item });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'Drive is already saved' });
    return next(error);
  }
});

router.delete('/saved-drives/:driveId', allow('student'), async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ message: 'Student profile not found' });
    await SavedDrive.deleteOne({ student: student._id, drive: req.params.driveId });
    return res.json({ message: 'Saved drive removed' });
  } catch (error) {
    return next(error);
  }
});

router.patch('/applications/:id/withdraw', allow('student'), async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ message: 'Student profile not found' });
    const application = await Application.findOne({
      _id: req.params.id,
      student: student._id,
    }).populate('drive', 'title');
    if (!application) return res.status(404).json({ message: 'Application not found' });
    if (['selected', 'rejected', 'withdrawn'].includes(application.status)) {
      return res.status(400).json({ message: 'This application can no longer be withdrawn' });
    }
    application.status = 'withdrawn';
    await application.save();
    await notifyApplicationStudent(application, {
      title: 'Application withdrawn',
      message: `Your application for ${application.drive?.title || 'the drive'} was withdrawn.`,
      type: 'application',
      link: '/applications',
    });
    return res.json({ item: application });
  } catch (error) {
    return next(error);
  }
});

export default router;
