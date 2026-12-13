
import express from 'express';

import {
  createDoubt,
  getMyDoubts,
  getAllDoubts,
  replyToDoubt,
  updateDoubtStatus,
} from '../controllers/doubtController.js';

import {
  protect,
  checkRole,
} from '../middleware/authMiddleware.js';

const router = express.Router();

// Student routes
router.post('/', protect, checkRole('student'), createDoubt);
router.get('/my-doubts', protect, checkRole('student'), getMyDoubts);

// Teacher and admin routes
router.get('/all', protect, checkRole('teacher', 'admin'), getAllDoubts);

router.patch(
  '/:id/reply',
  protect,
  checkRole('teacher', 'admin'),
  replyToDoubt
);

router.patch(
  '/:id/status',
  protect,
  checkRole('teacher', 'admin'),
  updateDoubtStatus
);

export default router;
