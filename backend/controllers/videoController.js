
import VideoLecture from '../models/videoLecture.js';
import fs from 'fs';
import path from 'path';

// Add new video (Teacher only)
export const addVideo = async (req, res) => {
  try {
    const { title, description, subject } = req.body;

    if (!title || !subject || !req.file) {
      return res.status(400).json({
        success: false,
        message: 'Title, subject and video file are required',
      });
    }

    const video = await VideoLecture.create({
      title,
      description,
      subject,
      videoPath: `/uploads/videos/${req.file.filename}`,
      originalName: req.file.originalname,
      fileSize: req.file.size,
      uploadedBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: 'Video uploaded successfully',
      video,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to upload video',
    });
  }
};

// Get all videos

// Get all videos with search and pagination
export const getAllVideos = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const search = req.query.search?.trim();
    const subject = req.query.subject?.trim();

    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { subject: { $regex: search, $options: 'i' } },
      ];
    }

    if (subject) {
      filter.subject = { $regex: subject, $options: 'i' };
    }

    const totalVideos = await VideoLecture.countDocuments(filter);

    const videos = await VideoLecture.find(filter)
      .populate('uploadedBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      totalVideos,
      currentPage: page,
      totalPages: Math.ceil(totalVideos / limit),
      videos,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch videos',
    });
  }
};


// Get videos by subject
export const getVideosBySubject = async (req, res) => {
  try {
    const videos = await VideoLecture.find({
      subject: {
        $regex: req.params.subject,
        $options: 'i',
      },
    }).populate('uploadedBy', 'name');

    res.status(200).json({
      success: true,
      count: videos.length,
      videos,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch subject videos',
    });
  }
};


// Update video (Teacher only - own videos)
export const updateVideo = async (req, res) => {
  try {
    const video = await VideoLecture.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found',
      });
    }

    if (video.uploadedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can update only your own videos',
      });
    }

    const { title, description, subject } = req.body;

    if (title !== undefined) video.title = title;
    if (description !== undefined) video.description = description;
    if (subject !== undefined) video.subject = subject;

    // Replace video file if a new MP4 is uploaded
    if (req.file) {
      const oldFilePath = path.join(
        process.cwd(),
        'uploads',
        'videos',
        path.basename(video.videoPath)
      );

      video.videoPath = `/uploads/videos/${req.file.filename}`;
      video.originalName = req.file.originalname;
      video.fileSize = req.file.size;

      await video.save();

      if (fs.existsSync(oldFilePath)) {
        fs.unlinkSync(oldFilePath);
      }
    } else {
      await video.save();
    }

    res.status(200).json({
      success: true,
      message: 'Video updated successfully',
      video,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update video',
    });
  }
};

// Delete video (Teacher only - own videos)
export const deleteVideo = async (req, res) => {
  try {
    const video = await VideoLecture.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found',
      });
    }

    if (video.uploadedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can delete only your own videos',
      });
    }

    const filePath = path.join(
      process.cwd(),
      'uploads',
      'videos',
      path.basename(video.videoPath)
    );

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await video.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Video deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete video',
    });
  }
};
