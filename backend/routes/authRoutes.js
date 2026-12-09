
import express from 'express';
import {
  authStatus,
  registerUser,
} from '../controllers/authController.js';

const router = express.Router();

router.get('/status', authStatus);
router.post('/register', registerUser);

export default router;
