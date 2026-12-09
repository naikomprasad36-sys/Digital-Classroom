
import express from 'express';

import {
  authStatus,
  registerUser,
  loginUser,
  getMyProfile
} from '../controllers/authController.js';

import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/status', authStatus);

router.post('/register', registerUser);

router.post('/login', loginUser);

// Protected Profile API
router.get('/profile', protect, getMyProfile);

export default router;