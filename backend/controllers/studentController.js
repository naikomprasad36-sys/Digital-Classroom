import Enrollment from '../models/enrollment.js';
import Doubt from '../models/doubt.js';
import Assignment from '../models/assignment.js';
import Submission from '../models/submission.js';
import QuizAttempt from '../models/quizAttempt.js';
import VideoLecture from '../models/videoLecture.js';
import Notification from '../models/notification.js';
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
    const studentId = req.user.id;

    const student = await User.findById(studentId)
      .select('-password');

    if (!student || student.role !== 'student') {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    // Fetch all dashboard data together
    const [
      enrollments,
      attendanceRecords,
      doubts,
      assignments,
      submissions,
      quizAttempts,
      videos,
      notifications,
    ] = await Promise.all([
      Enrollment.find({ student: studentId })
        .populate({
          path: 'course',
          populate: {
            path: 'teacher',
            select: 'name email',
          },
        })
        .sort({ enrolledAt: -1 }),

      Attendance.find({ student: studentId })
        .sort({ date: -1 }),

      Doubt.find({ student: studentId })
        .sort({ createdAt: -1 }),

      Assignment.find({ isActive: true })
        .select('title description subject dueDate createdBy createdAt')
        .sort({ dueDate: 1 }),

      Submission.find({ student: studentId })
        .select('assignment submittedAt marks feedback status'),

      QuizAttempt.find({ student: studentId })
        .select('quiz startedAt completedAt obtainedMarks totalMarks status submittedAt')
        .sort({ createdAt: -1 }),

      VideoLecture.find()
        .select('title description subject videoPath originalName fileSize uploadedBy createdAt')
        .populate('uploadedBy', 'name')
        .sort({ createdAt: -1 }),

      Notification.find({
        isActive: true,
        targetRole: { $in: ['all', 'student'] },
      })
        .select('title message targetRole createdAt')
        .sort({ createdAt: -1 })
        .limit(10),
    ]);

    // Attendance summary
    const totalClasses = attendanceRecords.length;

    const presentClasses = attendanceRecords.filter(
      (item) => item.status === 'present'
    ).length;

    const absentClasses = attendanceRecords.filter(
      (item) => item.status === 'absent'
    ).length;

    const lateClasses = attendanceRecords.filter(
      (item) => item.status === 'late'
    ).length;

    const attendancePercentage = totalClasses
      ? ((presentClasses / totalClasses) * 100).toFixed(2)
      : '0.00';

    // Assignment submission mapping
    const submittedAssignmentIds = new Set(
      submissions.map((item) => item.assignment.toString())
    );

    const assignmentData = assignments.map((assignment) => {
      const submission = submissions.find(
        (item) => item.assignment.toString() === assignment._id.toString()
      );

      return {
        ...assignment.toObject(),
        isSubmitted: Boolean(submission),
        submission: submission || null,
        isOverdue:
          !submission && new Date(assignment.dueDate) < new Date(),
      };
    });

    const submittedCount = assignmentData.filter(
      (item) => item.isSubmitted
    ).length;

    const pendingCount = assignmentData.filter(
      (item) => !item.isSubmitted
    ).length;

    const overdueCount = assignmentData.filter(
      (item) => item.isOverdue
    ).length;

    // Quiz summary
    const completedQuizzes = quizAttempts.filter(
      (item) => item.status === 'completed'
    );

    const expiredQuizzes = quizAttempts.filter(
      (item) => item.status === 'expired'
    );

    const inProgressQuizzes = quizAttempts.filter(
      (item) => item.status === 'inProgress'
    );

    // Doubt summary
    const pendingDoubts = doubts.filter(
      (item) => item.status === 'pending'
    ).length;

    const answeredDoubts = doubts.filter(
      (item) => item.status === 'answered'
    ).length;

    res.status(200).json({
      success: true,
      message: 'Student dashboard fetched successfully',

      student: {
        id: student._id,
        name: student.name,
        email: student.email,
        role: student.role,
      },

      courses: {
        total: enrollments.length,
        data: enrollments,
      },

      attendance: {
        totalClasses,
        presentClasses,
        absentClasses,
        lateClasses,
        attendancePercentage: `${attendancePercentage}%`,
        recentRecords: attendanceRecords.slice(0, 5),
      },

      assignments: {
        total: assignments.length,
        submitted: submittedCount,
        pending: pendingCount,
        overdue: overdueCount,
        data: assignmentData,
      },

      quizzes: {
        totalAttempts: quizAttempts.length,
        completed: completedQuizzes.length,
        expired: expiredQuizzes.length,
        inProgress: inProgressQuizzes.length,

        results: quizAttempts.map((item) => ({
          id: item._id,
          quizId: item.quiz,
          obtainedMarks: item.obtainedMarks,
          totalMarks: item.totalMarks,
          status: item.status,
          startedAt: item.startedAt,
          completedAt: item.completedAt,
          submittedAt: item.submittedAt,
        })),
      },

      videos: {
        total: videos.length,
        data: videos,
      },

      notifications: {
        total: notifications.length,
        data: notifications,
      },

      doubts: {
        total: doubts.length,
        pending: pendingDoubts,
        answered: answeredDoubts,
        data: doubts,
      },
    });
  } catch (error) {
    console.error('Student Dashboard Error:', error);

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
