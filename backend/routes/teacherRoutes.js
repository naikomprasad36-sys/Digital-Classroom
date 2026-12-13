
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

// Teacher Attendance API
router.post(
  '/attendance',
  protect,
  checkRole('teacher'),
  markAttendance
);

export default router;
