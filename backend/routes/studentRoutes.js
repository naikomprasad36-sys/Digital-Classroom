import express from 'express';
import { studentStatus } from '../controllers/studentController.js';
// Future: import { protect, checkRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// Future: router.use(protect, checkRole('student'));
router.get('/status', studentStatus);

// Team members add routes below:
// M1 (Quiz):          router.get('/quiz', ...)
// M3 (Attendance):    router.get('/attendance', ...)
// M4 (Video):         router.get('/video-lectures', ...)
// M5 (Notifications): router.get('/notifications', ...)

export default router;
