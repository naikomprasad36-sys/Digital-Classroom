import express from 'express';
import { teacherStatus } from '../controllers/teacherController.js';
// Future: import { protect, checkRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// Future: router.use(protect, checkRole('teacher'));
router.get('/status', teacherStatus);

// Team members add routes below:
// M1 (Quiz):       router.post('/quiz', ...)
// M3 (Attendance): router.post('/attendance', ...)
// M4 (Video):      router.post('/video-lectures', ...)
// M5 (Notices):    router.post('/notices', ...)

export default router;
