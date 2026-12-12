
import express from 'express';

import {
  createAssignment,
  getAssignments,
  updateAssignment,
  deleteAssignment,
  submitAssignment,
  getMySubmissions,
  getAssignmentSubmissions,
  evaluateSubmission,
} from '../controllers/assignmentController.js';

import {
  protect,
  checkRole,
} from '../middleware/authMiddleware.js';

const router = express.Router();

// View assignments
router.get('/', protect, getAssignments);

// Student: view own submissions
router.get(
  '/my-submissions',
  protect,
  checkRole('student'),
  getMySubmissions
);

// Teacher: create assignment
router.post(
  '/',
  protect,
  checkRole('teacher'),
  createAssignment
);

// Student: submit assignment
router.post(
  '/:id/submit',
  protect,
  checkRole('student'),
  submitAssignment
);

// Teacher: view submissions
router.get(
  '/:id/submissions',
  protect,
  checkRole('teacher'),
  getAssignmentSubmissions
);

// Teacher: evaluate submission
router.patch(
  '/submissions/:id/evaluate',
  protect,
  checkRole('teacher'),
  evaluateSubmission
);

// Teacher: update assignment
router.patch(
  '/:id',
  protect,
  checkRole('teacher'),
  updateAssignment
);

// Teacher: delete assignment
router.delete(
  '/:id',
  protect,
  checkRole('teacher'),
  deleteAssignment
);

export default router;
