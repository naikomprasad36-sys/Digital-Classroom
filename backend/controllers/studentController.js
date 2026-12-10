import Attendance from '../models/attendance.js';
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

export const getStudentAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.find({
      student: req.user.id,
    }).sort({ date: -1 });

    const totalClasses = attendance.length;

    const presentClasses = attendance.filter(
      (record) => record.status === 'present'
    ).length;

    const absentClasses = attendance.filter(
      (record) => record.status === 'absent'
    ).length;

    const lateClasses = attendance.filter(
      (record) => record.status === 'late'
    ).length;

    const attendancePercentage = totalClasses > 0
      ? ((presentClasses / totalClasses) * 100).toFixed(2)
      : '0.00';

    res.status(200).json({
      success: true,
      message: 'Attendance fetched successfully',
      summary: {
        totalClasses,
        presentClasses,
        absentClasses,
        lateClasses,
        attendancePercentage: `${attendancePercentage}%`,
      },
      attendance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching attendance',
    });
  }
};
