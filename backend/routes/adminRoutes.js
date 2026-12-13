
import express from 'express';
import {
  protect,
  checkRole,
} from '../middleware/authMiddleware.js';

import {
  adminStatus,
  getAdminDashboard,
  getAllUsers,
  getUserById,
  updateUserRole,
  deleteUser,
  getAllCourses,
  updateCourseStatus,
  getAllAssignments,
  getAllQuizzes,
  getAllDoubts,
  createNotice,
  getAdminNotices,
} from '../controllers/adminController.js';

const router = express.Router();

// All admin routes require admin login
router.use(protect, checkRole('admin'));

router.get('/status', adminStatus);
router.get('/dashboard', getAdminDashboard);

// User management
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.patch('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);

// Course management
router.get('/courses', getAllCourses);
router.patch('/courses/:id/status', updateCourseStatus);

// Academic data
router.get('/assignments', getAllAssignments);
router.get('/quizzes', getAllQuizzes);
router.get('/doubts', getAllDoubts);

// Institutional notices
router.post('/notices', createNotice);
router.get('/notices', getAdminNotices);

export default router;
