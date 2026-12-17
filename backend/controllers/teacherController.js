
import Attendance from '../models/attendance.js';
import User from '../models/user.js';
import Course from '../models/course.js';
import Enrollment from '../models/enrollment.js';
import Assignment from '../models/assignment.js';
import Submission from '../models/submission.js';
import Quiz from '../models/quiz.js';
import QuizAttempt from '../models/quizAttempt.js';
import VideoLecture from '../models/videoLecture.js';
import Notification from '../models/notification.js';
import Doubt from '../models/doubt.js';

// Teacher marks student attendance
export const markAttendance = async (req, res) => {
  try {
    const { studentId, subject, date, status } = req.body;

    if (!studentId || !subject || !date || !status) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all attendance details',
      });
    }

    if (!['present', 'absent', 'late'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid attendance status',
      });
    }

    const student = await User.findById(studentId);

    if (!student || student.role !== 'student') {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const attendanceDate = new Date(date);

    if (Number.isNaN(attendanceDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid attendance date',
      });
    }

    const attendance = await Attendance.create({
      student: studentId,
      subject,
      date: attendanceDate,
      status,
      markedBy: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: 'Attendance marked successfully',
      attendance,
    });
  } catch (error) {
    console.error('ATTENDANCE ERROR:', error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Teacher Dashboard
export const getTeacherDashboard = async (req, res) => {
  try {
    const teacherId = req.user.id;

    // Teacher profile
    const teacher = await User.findById(teacherId)
      .select('-password');

    if (!teacher || teacher.role !== 'teacher') {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found',
      });
    }

    // Fetch teacher's main data
    const [
      courses,
      assignments,
      quizzes,
      videos,
      notifications,
      attendance,
      doubts,
    ] = await Promise.all([
      Course.find({ teacher: teacherId }).sort({ createdAt: -1 }),

      Assignment.find({ createdBy: teacherId })
        .sort({ createdAt: -1 }),

      Quiz.find({ createdBy: teacherId })
        .select('title subject description duration isActive createdAt')
        .sort({ createdAt: -1 }),

      VideoLecture.find({ uploadedBy: teacherId })
        .sort({ createdAt: -1 }),

      Notification.find({ createdBy: teacherId })
        .sort({ createdAt: -1 }),

      Attendance.find({ markedBy: teacherId })
        .populate('student', 'name email')
        .sort({ date: -1 }),

      Doubt.find({})
        .populate('student', 'name email')
        .populate('repliedBy', 'name email')
        .sort({ createdAt: -1 }),
    ]);

    // Course-wise enrolled students
    const courseIds = courses.map((course) => course._id);

    const enrollmentCounts = await Enrollment.aggregate([
      {
        $match: {
          course: { $in: courseIds },
        },
      },
      {
        $group: {
          _id: '$course',
          totalStudents: { $sum: 1 },
        },
      },
    ]);

    const enrollmentMap = {};

    enrollmentCounts.forEach((item) => {
      enrollmentMap[item._id.toString()] = item.totalStudents;
    });

    const coursesWithStudents = courses.map((course) => ({
      ...course.toObject(),
      totalStudents: enrollmentMap[course._id.toString()] || 0,
    }));

    // Assignment submissions
    const assignmentIds = assignments.map(
      (assignment) => assignment._id
    );

    const submissions = await Submission.find({
      assignment: { $in: assignmentIds },
    })
      .populate('student', 'name email')
      .populate('assignment', 'title subject dueDate')
      .sort({ submittedAt: -1 });

    // Quiz attempts and results
    const quizIds = quizzes.map((quiz) => quiz._id);

    const quizAttempts = await QuizAttempt.find({
      quiz: { $in: quizIds },
    })
      .populate('student', 'name email')
      .populate('quiz', 'title subject')
      .select('-answers')
      .sort({ createdAt: -1 });

    // Assignment summary
    const pendingSubmissions = submissions.filter(
      (item) => item.status === 'submitted'
    ).length;

    const reviewedSubmissions = submissions.filter(
      (item) => item.status === 'reviewed'
    ).length;

    // Doubt summary
    const pendingDoubts = doubts.filter(
      (item) => item.status === 'pending'
    ).length;

    const answeredDoubts = doubts.filter(
      (item) => item.status === 'answered'
    ).length;

    // Attendance summary
    const presentCount = attendance.filter(
      (item) => item.status === 'present'
    ).length;

    const absentCount = attendance.filter(
      (item) => item.status === 'absent'
    ).length;

    const lateCount = attendance.filter(
      (item) => item.status === 'late'
    ).length;

    // Quiz summary
    const completedQuizzes = quizAttempts.filter(
      (item) => item.status === 'completed'
    ).length;

    const expiredQuizzes = quizAttempts.filter(
      (item) => item.status === 'expired'
    ).length;

    return res.status(200).json({
      success: true,
      message: 'Teacher dashboard fetched successfully',

      teacher,

      summary: {
        totalCourses: courses.length,
        totalEnrolledStudents: enrollmentCounts.reduce(
          (total, item) => total + item.totalStudents,
          0
        ),
        totalAssignments: assignments.length,
        totalSubmissions: submissions.length,
        pendingSubmissions,
        reviewedSubmissions,
        totalQuizzes: quizzes.length,
        totalQuizAttempts: quizAttempts.length,
        completedQuizzes,
        expiredQuizzes,
        totalVideos: videos.length,
        totalNotifications: notifications.length,
        totalDoubts: doubts.length,
        pendingDoubts,
        answeredDoubts,
        totalAttendanceRecords: attendance.length,
        presentCount,
        absentCount,
        lateCount,
      },

      courses: coursesWithStudents,
      assignments,
      submissions,
      quizzes,
      quizAttempts,
      videos,
      notifications,
      doubts,
      attendance,
    });
  } catch (error) {
    console.error('TEACHER DASHBOARD ERROR:', error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
