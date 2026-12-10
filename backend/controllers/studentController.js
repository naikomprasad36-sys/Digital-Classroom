
import User from '../models/user.js';

export const studentStatus = (req, res) => {
  res.json({
    success: true,
    message: 'Student API ready.',
  });
};

export const getStudentDashboard = async (req, res) => {
  try {
    const student = await User.findById(req.user.id).select('-password');

    if (!student || student.role !== 'student') {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Student dashboard data fetched successfully',
      student: {
        id: student._id,
        name: student.name,
        email: student.email,
        role: student.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error while fetching dashboard',
    });
  }
};
