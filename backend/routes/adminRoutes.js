import express from 'express';
import { adminStatus } from '../controllers/adminController.js';
// Future: import { protect, checkRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// Future: router.use(protect, checkRole('admin'));
router.get('/status', adminStatus);

// M5 (Notices & Scheduled Notifications):
// router.post('/notices', ...)

export default router;
