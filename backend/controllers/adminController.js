import Doubt from '../models/doubt.js';
import mongoose from 'mongoose';

import User from '../models/user.js';
import Course from '../models/course.js';
import Assignment from '../models/assignment.js';
import Quiz from '../models/quiz.js';

import Notification from '../models/notification.js';

// Admin status
export const adminStatus = (req, res) => {
  res.json({
    success: true,
    message: 'Admin API ready.',
  });
};


// Admin Dashboard
export const getAdminDashboard = async (req, res) => {
  try {
    const [
      totalUsers,
      totalStudents,
      totalTeachers,
      totalAdmins,
      totalCourses,
      activeCourses,
      inactiveCourses,
      totalAssignments,
      totalQuizzes,
      totalDoubts,
      pendingDoubts,
      totalNotifications,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'teacher' }),
      User.countDocuments({ role: 'admin' }),
      Course.countDocuments(),
      Course.countDocuments({ status: 'active' }),
      Course.countDocuments({ status: 'inactive' }),
      Assignment.countDocuments(),
      Quiz.countDocuments(),
      Doubt.countDocuments(),
      Doubt.countDocuments({ status: 'pending' }),
      Notification.countDocuments(),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Admin dashboard fetched successfully',
      statistics: {
        totalUsers,
        totalStudents,
        totalTeachers,
        totalAdmins,
        totalCourses,
        activeCourses,
        inactiveCourses,
        totalAssignments,
        totalQuizzes,
        totalDoubts,
        pendingDoubts,
        totalNotifications,
      },
    });
  } catch (error) {
    console.error('ADMIN DASHBOARD ERROR:', error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Get all users
export const getAllUsers = async (req, res) => {
  try {
    const { role } = req.query;

    const filter = {};

    if (role) {
      if (!['student', 'teacher', 'admin'].includes(role)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid user role',
        });
      }
      filter.role = role;
    }

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: users.length,
      users,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Get one user
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID',
      });
    }

    const user = await User.findById(id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Change user role
export const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID',
      });
    }

    if (!['student', 'teacher'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be student or teacher',
      });
    }

    if (id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot change your own role',
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    user.role = role;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'User role updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Delete user
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID',
      });
    }

    if (id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Admin cannot delete their own account',
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    await User.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Get all courses
export const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find()
      .populate('teacher', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: courses.length,
      courses,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Activate or deactivate course
export const updateCourseStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid course ID',
      });
    }

    if (!['active', 'inactive'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be active or inactive',
      });
    }

    const course = await Course.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Course status updated successfully',
      course,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Get all assignments
export const getAllAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find()
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: assignments.length,
      assignments,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Get all quizzes
export const getAllQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find()
      .select('-questions.correctAnswer')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: quizzes.length,
      quizzes,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Get all doubts
export const getAllDoubts = async (req, res) => {
  try {
    const doubts = await Doubt.find()
      .populate('student', 'name email')
      .populate('repliedBy', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: doubts.length,
      doubts,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Create institutional notice
export const createNotice = async (req, res) => {
  try {
    const { title, message, targetRole } = req.body;

    if (!title || !message) {
      return res.status(400).json({
        success: false,
        message: 'Title and message are required',
      });
    }

    const allowedTargets = ['all', 'student', 'teacher'];

    const audience = targetRole || 'all';

    if (!allowedTargets.includes(audience)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid notice target role',
      });
    }

    const notice = await Notification.create({
      title,
      message,
      createdBy: req.user.id,
      targetRole: audience,
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: 'Institutional notice created successfully',
      notice,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Get admin-created notices
export const getAdminNotices = async (req, res) => {
  try {
    const notices = await Notification.find({
      createdBy: req.user.id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: notices.length,
      notices,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
