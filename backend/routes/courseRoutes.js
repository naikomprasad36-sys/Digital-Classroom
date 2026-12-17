
import express from 'express';

import {
  createCourse,
  getCourses,
  getMyCourses,
  getCourseById,
  updateCourse,
} from '../controllers/courseController.js';

import {
  protect,
  checkRole,
} from '../middleware/authMiddleware.js';

const router = express.Router();

// Teacher creates course
router.post(
  '/',
  protect,
  checkRole('teacher', 'admin'),
  createCourse
);

// Teacher views own courses
router.get(
  '/my-courses',
  protect,
  checkRole('teacher', 'admin'),
  getMyCourses
);

// All logged-in users can view active courses
router.get(
  '/',
  protect,
  getCourses
);

// View single course
router.get(
  '/:id',
  protect,
  getCourseById
);

// Teacher or admin updates course
router.patch(
  '/:id',
  protect,
  checkRole('teacher', 'admin'),
  updateCourse
);

export default router;