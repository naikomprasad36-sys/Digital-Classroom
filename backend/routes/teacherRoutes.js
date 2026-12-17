
import videoRoutes from './videoRoutes.js';
import express from 'express';

import {
  markAttendance,
  getTeacherDashboard,
} from '../controllers/teacherController.js';

import {
  protect,
  checkRole,
} from '../middleware/authMiddleware.js';

const router = express.Router();

// Teacher Dashboard
router.get(
  '/dashboard',
  protect,
  checkRole('teacher'),
  getTeacherDashboard
);
// Future: router.use(protect, checkRole('teacher'));
router.get('/status', teacherStatus);
router.use('/video-lectures', videoRoutes);

// Teacher Attendance API
router.post(
  '/attendance',
  protect,
  checkRole('teacher'),
  markAttendance
);

export default router;
