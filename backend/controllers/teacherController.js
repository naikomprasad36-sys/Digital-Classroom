
import Attendance from '../models/attendance.js';
import User from '../models/user.js';

// Teacher marks student attendance
export const markAttendance = async (req, res) => {
  try {
    const { studentId, subject, date, status } = req.body;

    // Check required fields
    if (!studentId || !subject || !date || !status) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all attendance details',
      });
    }

    // Check valid attendance status
    if (!['present', 'absent', 'late'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid attendance status',
      });
    }

    // Check student exists
    const student = await User.findById(studentId);

    if (!student || student.role !== 'student') {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    // Check date validity
    const attendanceDate = new Date(date);

    if (Number.isNaN(attendanceDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid attendance date',
      });
    }

    // Save attendance
    const attendance = await Attendance.create({
      student: studentId,
      subject,
      date: attendanceDate,
      status,
      markedBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: 'Attendance marked successfully',
      attendance,
    });

 } catch (error) {
  console.error('ATTENDANCE ERROR:', error);

  res.status(500).json({
    success: false,
    message: error.message,
  });
}
};
