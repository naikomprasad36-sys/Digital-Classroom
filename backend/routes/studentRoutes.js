
import express from 'express';

import {
  studentStatus,
  getStudentDashboard,
} from '../controllers/studentController.js';

import {
  protect,
  checkRole,
} from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/status', studentStatus);

router.get(
  '/dashboard',
  protect,
  checkRole('student'),
  getStudentDashboard
);

// Team members add routes below:
// M1 (Quiz):          router.get('/quiz', ...)
// M3 (Attendance):    router.get('/attendance', ...)
// M4 (Video):         router.get('/video-lectures', ...)
// M5 (Notifications): router.get('/notifications', ...)

export default router;
