import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { allow, auth } from '../middleware.js';
import { auditMutations } from '../middleware/audit.js';
import { Application, Drive, Student, User } from '../models.js';
import { notifyApplicationStudent, syncStudentPlacement } from '../services/notificationService.js';
import { parseCsv } from '../services/csvService.js';
import { ownsRecruiterDrive } from '../services/recruiterScope.js';
import { syncApplicationResult } from '../services/resultService.js';

const router = Router();
router.use(auth, auditMutations);

router.post('/students/import', allow('admin', 'officer'), async (req, res, next) => {
  try {
    let rows;
    if (Array.isArray(req.body?.items)) {
      rows = req.body.items;
    } else if (typeof req.body?.csv === 'string' && req.body.csv.length <= 1_000_000) {
      rows = parseCsv(req.body.csv);
    } else {
      return res.status(400).json({ message: 'Provide a CSV file under 1 MB or a student list' });
    }
    if (!rows.length || rows.length > 500) {
      return res.status(400).json({ message: 'Import between 1 and 500 students at a time' });
    }

    const created = [];
    const errors = [];
    for (const [index, row] of rows.entries()) {
      const name = typeof row?.name === 'string' ? row.name.trim() : '';
      const email = typeof row?.email === 'string' ? row.email.trim().toLowerCase() : '';
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.push({ row: index + 2, message: 'Valid name and email are required' });
        continue;
      }
      const password = typeof row.password === 'string' && row.password.length >= 8
        ? row.password
        : randomBytes(18).toString('base64url');
      let user;
      try {
        user = await User.create({
          name,
          email,
          passwordHash: await bcrypt.hash(password, 12),
          role: 'student',
        });
        const student = await Student.create({
          user: user._id,
          rollNo: row.rollNo || undefined,
          department: row.department || undefined,
          branch: row.branch || undefined,
          graduationYear: row.graduationYear || undefined,
          cgpa: row.cgpa || undefined,
          activeBacklogs: row.activeBacklogs || undefined,
          skills: row.skills ? String(row.skills).split('|').map(value => value.trim()).filter(Boolean) : [],
        });
        created.push({ name, email, password, studentId: student._id });
      } catch (error) {
        if (user) await User.findByIdAndDelete(user._id);
        if (error.code === 11000) {
          errors.push({ row: index + 2, message: 'Email already exists' });
        } else {
          errors.push({ row: index + 2, message: error.message });
        }
      }
    }
    return res.status(201).json({ created, errors });
  } catch (error) {
    return next(error);
  }
});

router.post('/drives/:id/approve', allow('admin', 'officer'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid drive ID' });
    }
    const drive = await Drive.findById(req.params.id);
    if (!drive) return res.status(404).json({ message: 'Drive not found' });
    if (drive.status !== 'draft') {
      return res.status(400).json({ message: 'Only draft drives can be approved' });
    }
    drive.status = 'open';
    await drive.save();
    return res.json({ item: drive });
  } catch (error) {
    return next(error);
  }
});

router.post('/applications/bulk-status', allow('admin', 'officer', 'recruiter'), async (req, res, next) => {
  try {
    const { ids, status } = req.body || {};
    const allowedStatuses = ['under_review', 'shortlisted', 'interview', 'selected', 'rejected', 'on_hold'];
    if (!Array.isArray(ids) || !ids.length || ids.length > 100 || !allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Select up to 100 applications and a valid pipeline status' });
    }
    if (ids.some(id => !mongoose.isValidObjectId(id))) {
      return res.status(400).json({ message: 'One or more application IDs are invalid' });
    }
    const applications = await Application.find({ _id: { $in: ids } }).populate('drive', 'company createdBy');
    if (applications.length !== new Set(ids.map(String)).size) {
      return res.status(404).json({ message: 'One or more applications were not found' });
    }
    if (req.user.role === 'recruiter' && applications.some(
      application => !application.drive || !ownsRecruiterDrive(req.user, application.drive),
    )) {
      return res.status(403).json({ message: 'The selection includes applications outside your drives' });
    }
    for (const application of applications) {
      application.status = status;
      await application.save();
      await syncApplicationResult(application);
      await notifyApplicationStudent(application, {
        title: 'Application status updated',
        message: `Your application status is now ${status}.`,
        type: 'application',
        link: '/applications',
      });
      await syncStudentPlacement(application, status);
    }
    return res.json({ updated: applications.length });
  } catch (error) {
    return next(error);
  }
});

router.post('/company/members', allow('recruiter'), async (req, res, next) => {
  try {
    const { name, password } = req.body || {};
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!req.user.company) {
      return res.status(400).json({ message: 'Link this recruiter account to a company first' });
    }
    if (typeof name !== 'string' || !name.trim() || !email || typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ message: 'Name, email and password (8+ characters) are required' });
    }
    const user = await User.create({
      name: name.trim(),
      email,
      passwordHash: await bcrypt.hash(password, 12),
      role: 'recruiter',
      company: req.user.company,
    });
    return res.status(201).json({
      item: { id: user._id, name: user.name, email: user.email, role: user.role, company: user.company },
    });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'An account with this email already exists' });
    return next(error);
  }
});

export default router;
