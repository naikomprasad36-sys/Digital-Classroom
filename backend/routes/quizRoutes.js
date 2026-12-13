
import express from 'express';

import {
  createQuiz,
  getQuizzes,
  getQuizById,
  startQuiz,
  attemptQuiz,
  getMyQuizResults,
  getQuizResults,
  deleteQuiz,
} from '../controllers/quizController.js';

import { protect, checkRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getQuizzes);

router.get('/my-results', protect, checkRole('student'), getMyQuizResults);

router.post('/', protect, checkRole('teacher'), createQuiz);

router.get('/:id', protect, getQuizById);

router.post('/:id/start', protect, checkRole('student'), startQuiz);

router.post('/:id/attempt', protect, checkRole('student'), attemptQuiz);

router.get('/:id/results', protect, checkRole('teacher'), getQuizResults);

router.delete('/:id', protect, checkRole('teacher'), deleteQuiz);

export default router;
