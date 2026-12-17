import videoRoutes from './videoRoutes.js';
import express from 'express';

import {
  studentStatus,
  getStudentDashboard,
  getStudentAttendance,
} from '../controllers/studentController.js';

import {
  protect,
  checkRole,
} from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/status', studentStatus);
router.use('/video-lectures', videoRoutes);

router.get(
  '/dashboard',
  protect,
  checkRole('student'),
  getStudentDashboard
);

router.get(
  '/attendance',
  protect,
  checkRole('student'),
  getStudentAttendance
);

export default router;
