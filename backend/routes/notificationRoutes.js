
import express from 'express';

import {
  createNotification,
  getNotifications,
  updateNotification,
  deleteNotification,
} from '../controllers/notificationController.js';

import {
  protect,
  checkRole,
} from '../middleware/authMiddleware.js';

const router = express.Router();

// Student and teacher can view notices
router.get('/', protect, getNotifications);

// Only teacher can create
router.post(
  '/',
  protect,
  checkRole('teacher'),
  createNotification
);

// Only teacher can update
router.patch(
  '/:id',
  protect,
  checkRole('teacher'),
  updateNotification
);

// Only teacher can delete
router.delete(
  '/:id',
  protect,
  checkRole('teacher'),
  deleteNotification
);

export default router;