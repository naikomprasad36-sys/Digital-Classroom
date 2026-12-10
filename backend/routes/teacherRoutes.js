
import express from 'express';

import { markAttendance } from '../controllers/teacherController.js';

import {
  protect,
  checkRole,
} from '../middleware/authMiddleware.js';

const router = express.Router();

// Teacher Attendance API
router.post(
  '/attendance',
  protect,
  checkRole('teacher'),
  markAttendance
);

export default router;
