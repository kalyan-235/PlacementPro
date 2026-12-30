import Notification from '../models/Notification.js';
import { Application, Student } from '../models.js';

export async function notifyUser(userId, { title, message, type = 'info', link = '' }) {
  return Notification.create({ user: userId, title, message, type, link });
}

export async function notifyApplicationStudent(application, notification) {
  const student = await Student.findById(application.student).select('user');
  if (student) return notifyUser(student.user, notification);
  return null;
}

export async function syncStudentPlacement(application, status) {
  if (status === 'selected') {
    await Student.findByIdAndUpdate(application.student, { placementStatus: 'Placed' });
    return;
  }
  const stillSelected = await Application.exists({
    student: application.student,
    status: 'selected',
  });
  if (!stillSelected) {
    await Student.findByIdAndUpdate(application.student, { placementStatus: 'Not Placed' });
  }
}

export async function notifyForMutation(req, payload) {
  const item = payload?.item;
  if (!item) return;
  const path = req.path;
  let application;
  let notification;

  if (path === '/applications' && req.method === 'POST') {
    application = item;
    notification = {
      title: 'Application submitted',
      message: 'Your application was submitted successfully.',
      type: 'application',
      link: '/applications',
    };
  } else if (path.startsWith('/applications/') && req.method === 'PATCH') {
    application = item;
    notification = {
      title: 'Application status updated',
      message: `Your application status is now ${item.status}.`,
      type: 'application',
      link: '/applications',
    };
  } else if (
    (req.method === 'POST' && path === '/interviews')
    || (req.method === 'PATCH' && path.startsWith('/interviews/'))
  ) {
    const applicationId = item.application?._id || item.application;
    application = await Application.findById(applicationId);
    notification = {
      title: 'Interview updated',
      message: `Your interview schedule was ${req.method === 'POST' ? 'created' : 'updated'}.`,
      type: 'interview',
      link: '/interviews',
    };
  } else if (path.startsWith('/results') && ['POST', 'PATCH'].includes(req.method)) {
    const applicationId = item.application?._id || item.application;
    application = await Application.findById(applicationId);
    notification = {
      title: 'Placement result updated',
      message: `Your placement outcome is ${item.outcome}.`,
      type: 'result',
      link: '/results',
    };
  }

  if (application && notification) {
    if (path.startsWith('/applications/') && req.method === 'PATCH') {
      await syncStudentPlacement(application, item.status);
    }
    if (path.startsWith('/results') && ['POST', 'PATCH'].includes(req.method)) {
      await syncStudentPlacement(application, item.outcome);
    }
    await notifyApplicationStudent(application, notification);
  }
}
