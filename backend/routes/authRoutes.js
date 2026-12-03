import express from 'express';
import { authStatus } from '../controllers/authController.js';

const router = express.Router();

// M2 adds: router.post('/login', loginUser);
router.get('/status', authStatus);

export default router;
