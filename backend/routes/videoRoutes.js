
import express from 'express';

import {
  addVideo,
  getAllVideos,
  getVideosBySubject,
  updateVideo,
  deleteVideo,
} from '../controllers/videoController.js';

import uploadVideo from '../middleware/uploadVideo.js';

import {
  protect,
  checkRole,
} from '../middleware/authMiddleware.js';

const router = express.Router();

// Get all videos, search and pagination
router.get('/', protect, getAllVideos);

// Get videos by subject
router.get('/subject/:subject', protect, getVideosBySubject);

// Upload video
router.post(
  '/',
  protect,
  checkRole('teacher'),
  uploadVideo.single('video'),
  addVideo
);

// Update video
router.patch(
  '/:id',
  protect,
  checkRole('teacher'),
  uploadVideo.single('video'),
  updateVideo
);

// Delete video
router.delete(
  '/:id',
  protect,
  checkRole('teacher'),
  deleteVideo
);

export default router;
