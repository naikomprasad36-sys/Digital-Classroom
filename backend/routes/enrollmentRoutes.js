
import express from 'express';

import {
  enrollCourse,
  getMyEnrollments,
  getCourseEnrollments,
} from '../controllers/enrollmentController.js';

import {
  protect,
  checkRole,
} from '../middleware/authMiddleware.js';

const router = express.Router();

// Student enrolls
router.post(
  '/:courseId',
  protect,
  checkRole('student'),
  enrollCourse
);

// Student views enrolled courses
router.get(
  '/my-enrollments',
  protect,
  checkRole('student'),
  getMyEnrollments
);

// Teacher/admin views students of a course
router.get(
  '/course/:courseId',
  protect,
  checkRole('teacher', 'admin'),
  getCourseEnrollments
);

export default router;