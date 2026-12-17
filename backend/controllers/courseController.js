
import Course from '../models/course.js';

// 1. Teacher creates course
export const createCourse = async (req, res) => {
  try {
    const { title, description, subject, category } = req.body;

    if (!title || !description || !subject) {
      return res.status(400).json({
        success: false,
        message: 'Title, description and subject are required',
      });
    }

    const course = await Course.create({
      title,
      description,
      subject,
      category: category || 'General',
      teacher: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: 'Course created successfully',
      course,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 2. View all active courses
export const getCourses = async (req, res) => {
  try {
    const courses = await Course.find({ status: 'active' })
      .populate('teacher', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: courses.length,
      courses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. Teacher views own courses
export const getMyCourses = async (req, res) => {
  try {
    const courses = await Course.find({
      teacher: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: courses.length,
      courses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 4. View single course
export const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('teacher', 'name email');

    if (!course || course.status !== 'active') {
      return res.status(404).json({
        success: false,
        message: 'Course not found or inactive',
      });
    }

    res.status(200).json({
      success: true,
      course,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 5. Teacher updates own course
export const updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    const isAdmin = req.user.role === 'admin';
    const isOwner = course.teacher.toString() === req.user.id;

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'You cannot update this course',
      });
    }

    const allowedFields = [
      'title',
      'description',
      'subject',
      'category',
      'status',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        course[field] = req.body[field];
      }
    }

    await course.save();

    res.status(200).json({
      success: true,
      message: 'Course updated successfully',
      course,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};