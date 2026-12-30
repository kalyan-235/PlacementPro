import { Router } from 'express';
import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { allow, auth } from '../middleware.js';
import { auditMutations } from '../middleware/audit.js';
import { Application, Drive, Student } from '../models.js';
import { getResumeExtension } from '../services/resumeService.js';
import { recruiterDriveFilter } from '../services/recruiterScope.js';

const router = Router();
const uploadDirectory = path.resolve(
  process.env.UPLOAD_DIRECTORY
    || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'uploads', 'resumes'),
);
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(req, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase();
    if (!['.pdf', '.docx'].includes(extension)) {
      const error = new Error('Only PDF and DOCX resumes are allowed');
      error.status = 400;
      return callback(error);
    }
    return callback(null, true);
  },
});
function handleResumeUpload(req, res, next) {
  upload.single('resume')(req, res, error => {
    if (!error) return next();
    if (error instanceof multer.MulterError) {
      const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
      return res.status(status).json({ message: status === 413 ? 'Resume must be 5 MB or smaller' : 'Invalid resume upload' });
    }
    return next(error);
  });
}

router.use(auth, auditMutations);

router.post('/files/resumes', allow('student'), handleResumeUpload, async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Select a PDF or DOCX resume to upload' });
    const extension = getResumeExtension(req.file);
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ message: 'Student profile not found' });

    const previousUrl = student.resumeUrl;
    const id = randomUUID();
    await mkdir(uploadDirectory, { recursive: true });
    await writeFile(path.join(uploadDirectory, `${id}${extension}`), req.file.buffer, { flag: 'wx' });
    student.resumeUrl = `/files/resumes/${id}`;
    await student.save();

    const previousId = /^\/files\/resumes\/([0-9a-f-]+)$/i.exec(previousUrl || '')?.[1];
    if (previousId) {
      for (const oldExtension of ['.pdf', '.docx']) {
        try {
          await unlink(path.join(uploadDirectory, `${previousId}${oldExtension}`));
        } catch (error) {
          if (error.code !== 'ENOENT') return next(error);
        }
      }
    }
    return res.status(201).json({ resumeUrl: student.resumeUrl });
  } catch (error) {
    return next(error);
  }
});

router.get('/files/resumes/:id', async (req, res, next) => {
  try {
    if (!/^[0-9a-f-]{36}$/i.test(req.params.id)) {
      return res.status(400).json({ message: 'Invalid resume ID' });
    }
    const student = await Student.findOne({ resumeUrl: `/files/resumes/${req.params.id}` });
    if (!student) return res.status(404).json({ message: 'Resume not found' });

    let permitted = req.user.role === 'admin' || req.user.role === 'officer';
    if (req.user.role === 'student') {
      permitted = String(student.user) === String(req.user._id);
    } else if (req.user.role === 'recruiter') {
      const driveIds = await Drive.find(recruiterDriveFilter(req.user)).distinct('_id');
      permitted = Boolean(await Application.exists({
        student: student._id,
        drive: { $in: driveIds },
      }));
    }
    if (!permitted) return res.status(403).json({ message: 'You do not have access to this resume' });

    const files = await Promise.all(['.pdf', '.docx'].map(async extension => {
      const filename = path.join(uploadDirectory, `${req.params.id}${extension}`);
      try {
        await readFile(filename);
        return { filename, extension };
      } catch (error) {
        if (error.code === 'ENOENT') return null;
        throw error;
      }
    }));
    const file = files.find(Boolean);
    if (!file) return res.status(404).json({ message: 'Resume file is missing' });
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Content-Type', file.extension === '.pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.set('Content-Disposition', `attachment; filename="resume${file.extension}"`);
    return res.sendFile(file.filename);
  } catch (error) {
    return next(error);
  }
});

export default router;
