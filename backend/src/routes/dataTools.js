import { Router } from 'express';
import { allow, auth } from '../middleware.js';
import { Application, Company, Drive, Interview, Student, User } from '../models.js';
import { recruiterDriveFilter } from '../services/recruiterScope.js';

const router = Router();
router.use(auth);

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function csvValue(value) {
  let text = String(value ?? '');
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

async function applicationFilter(user) {
  if (user.role === 'student') {
    const student = await Student.findOne({ user: user._id });
    return student ? { student: student._id } : { _id: { $in: [] } };
  }
  if (user.role === 'recruiter') {
    const drives = await Drive.find(recruiterDriveFilter(user)).distinct('_id');
    return { drive: { $in: drives } };
  }
  return {};
}

async function studentFilter(user) {
  if (user.role !== 'recruiter') return {};
  const drives = await Drive.find(recruiterDriveFilter(user)).distinct('_id');
  const applicants = await Application.find({ drive: { $in: drives } }).distinct('student');
  return { _id: { $in: applicants } };
}

router.get('/search', async (req, res, next) => {
  try {
    const type = String(req.query.type || 'drives');
    const query = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : '';
    const page = Math.min(10000, Math.max(1, Number.parseInt(req.query.page, 10) || 1));
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const match = query ? new RegExp(escapeRegex(query), 'i') : null;
    let items;
    let total;

    if (type === 'drives') {
      const filter = {};
      if (req.user.role === 'student') filter.status = 'open';
      if (req.user.role === 'recruiter') Object.assign(filter, recruiterDriveFilter(req.user));
      if (match) filter.$or = [{ title: match }, { location: match }];
      [items, total] = await Promise.all([
        Drive.find(filter).populate('company', 'name').sort('-createdAt').skip((page - 1) * limit).limit(limit),
        Drive.countDocuments(filter),
      ]);
    } else if (type === 'students' && ['admin', 'officer', 'recruiter'].includes(req.user.role)) {
      const userFilter = match ? { role: 'student', $or: [{ name: match }, { email: match }] } : { role: 'student' };
      const userIds = await User.find(userFilter).distinct('_id');
      const filter = { ...(await studentFilter(req.user)), user: { $in: userIds } };
      [items, total] = await Promise.all([
        Student.find(filter).populate('user', 'name email status').sort('-createdAt').skip((page - 1) * limit).limit(limit),
        Student.countDocuments(filter),
      ]);
    } else if (type === 'applications') {
      let filter = await applicationFilter(req.user);
      if (match) {
        const userIds = await User.find({ role: 'student', $or: [{ name: match }, { email: match }] }).distinct('_id');
        const studentIds = await Student.find({ user: { $in: userIds } }).distinct('_id');
        const driveIds = await Drive.find({ title: match }).distinct('_id');
        filter = {
          $and: [
            filter,
            { $or: [{ student: { $in: studentIds } }, { drive: { $in: driveIds } }] },
          ],
        };
      }
      [items, total] = await Promise.all([
        Application.find(filter).populate({ path: 'student', populate: { path: 'user', select: 'name email' } })
          .populate({ path: 'drive', populate: { path: 'company', select: 'name' } })
          .sort('-createdAt').skip((page - 1) * limit).limit(limit),
        Application.countDocuments(filter),
      ]);
    } else {
      return res.status(403).json({ message: 'Search type is not available for this role' });
    }
    return res.json({ items, total, page, limit, pages: Math.ceil(total / limit) });
  } catch (error) {
    return next(error);
  }
});

router.get('/exports/:type', async (req, res, next) => {
  try {
    let items;
    let columns;
    if (req.params.type === 'drives') {
      const filter = {};
      if (req.user.role === 'student') filter.status = 'open';
      else if (req.user.role === 'recruiter') Object.assign(filter, recruiterDriveFilter(req.user));
      items = await Drive.find(filter).populate('company', 'name').sort('-createdAt').limit(5000);
      columns = [
        ['Title', item => item.title],
        ['Company', item => item.company?.name],
        ['Status', item => item.status],
        ['Deadline', item => item.deadline?.toISOString?.()],
      ];
    } else if (req.params.type === 'applications') {
      items = await Application.find(await applicationFilter(req.user))
        .populate({ path: 'student', populate: { path: 'user', select: 'name email' } })
        .populate({ path: 'drive', populate: { path: 'company', select: 'name' } })
        .sort('-createdAt').limit(5000);
      columns = [
        ['Student', item => item.student?.user?.name],
        ['Email', item => item.student?.user?.email],
        ['Drive', item => item.drive?.title],
        ['Company', item => item.drive?.company?.name],
        ['Status', item => item.status],
      ];
    } else if (req.params.type === 'students' && ['admin', 'officer', 'recruiter'].includes(req.user.role)) {
      items = await Student.find(await studentFilter(req.user))
        .populate('user', 'name email')
        .sort('-createdAt').limit(5000);
      columns = [
        ['Name', item => item.user?.name],
        ['Email', item => item.user?.email],
        ['Roll number', item => item.rollNo],
        ['Branch', item => item.branch],
        ['CGPA', item => item.cgpa],
        ['Placement status', item => item.placementStatus],
      ];
    } else {
      return res.status(403).json({ message: 'Export type is not available for this role' });
    }
    const csv = [
      columns.map(([label]) => csvValue(label)).join(','),
      ...items.map(item => columns.map(([, getValue]) => csvValue(getValue(item))).join(',')),
    ].join('\r\n');
    res.set('Content-Type', 'text/csv; charset=utf-8');
    res.set('Content-Disposition', `attachment; filename="${req.params.type}.csv"`);
    return res.send(`\uFEFF${csv}`);
  } catch (error) {
    return next(error);
  }
});

router.get('/analytics', async (req, res, next) => {
  try {
    if (req.user.role === 'student') {
      const student = await Student.findOne({ user: req.user._id });
      if (!student) {
        return res.json({ role: 'student', totals: { applications: 0, interviews: 0, selected: 0, openDrives: 0 } });
      }
      const applications = await Application.find({ student: student?._id });
      return res.json({
        role: 'student',
        totals: {
          applications: applications.length,
          interviews: await Interview.countDocuments({
            application: { $in: applications.map(application => application._id) },
          }),
          selected: applications.filter(item => item.status === 'selected').length,
          openDrives: await Drive.countDocuments({ status: 'open' }),
        },
      });
    }
    if (req.user.role === 'recruiter') {
      const drives = await Drive.find(recruiterDriveFilter(req.user)).distinct('_id');
      const statuses = await Application.aggregate([
        { $match: { drive: { $in: drives } } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]);
      return res.json({
        role: 'recruiter',
        totals: {
          drives: drives.length,
          applications: await Application.countDocuments({ drive: { $in: drives } }),
          selected: await Application.countDocuments({ drive: { $in: drives }, status: 'selected' }),
        },
        pipeline: statuses,
      });
    }
    if (!['admin', 'officer'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Analytics are not available for this role' });
    }
    const pipeline = await Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    const departments = await Student.aggregate([
      { $group: { _id: '$department', students: { $sum: 1 }, placed: { $sum: { $cond: [{ $eq: ['$placementStatus', 'Placed'] }, 1, 0] } } } },
      { $sort: { students: -1 } },
      { $limit: 10 },
    ]);
    return res.json({
      role: req.user.role,
      totals: {
        students: await Student.countDocuments(),
        placed: await Student.countDocuments({ placementStatus: 'Placed' }),
        companies: await Company.countDocuments(),
        drives: await Drive.countDocuments(),
        applications: await Application.countDocuments(),
      },
      pipeline,
      departments,
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
