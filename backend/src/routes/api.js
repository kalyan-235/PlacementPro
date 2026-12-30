import controller from '../controllers/apiController.js';
import { Router } from 'express';
import notificationRoutes from './notifications.js';
import auditRoutes from './audit.js';
import announcementRoutes from './announcements.js';
import resumeRoutes from './resumes.js';
import studentWorkflowRoutes from './studentWorkflows.js';
import workflowRoutes from './workflows.js';
import dataToolRoutes from './dataTools.js';

const router = Router();
router.use(controller, studentWorkflowRoutes, workflowRoutes, dataToolRoutes, notificationRoutes, auditRoutes, announcementRoutes, resumeRoutes);

export default router;
