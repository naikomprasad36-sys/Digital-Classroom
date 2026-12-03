import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';
import PlaceholderPage from './components/PlaceholderPage';

// Public & System Pages
import Login from './pages/Login';
import Unauthorized from './pages/Unauthorized';
import NotFound from './pages/NotFound';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import StudentAttendance from './pages/student/StudentAttendance';
import StudentQuiz from './pages/student/StudentQuiz';
import StudentVideoLectures from './pages/student/StudentVideoLectures';
import StudentNotifications from './pages/student/StudentNotifications';

// Teacher Pages
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import TeacherAttendance from './pages/teacher/TeacherAttendance';
import TeacherQuiz from './pages/teacher/TeacherQuiz';
import TeacherVideoLectures from './pages/teacher/TeacherVideoLectures';
import TeacherNotices from './pages/teacher/TeacherNotices';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminNotices from './pages/admin/AdminNotices';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Student Portal */}
          <Route element={<ProtectedRoute allowedRole="student" />}>
            <Route path="/student" element={<DashboardLayout role="student" />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<StudentDashboard />} />
              <Route path="attendance" element={<StudentAttendance />} />
              <Route path="quiz" element={<StudentQuiz />} />
              <Route path="video-lectures" element={<StudentVideoLectures />} />
              <Route path="notifications" element={<StudentNotifications />} />
              <Route path="study-material" element={<PlaceholderPage title="Study Material" />} />
              <Route path="assignments" element={<PlaceholderPage title="Assignments" />} />
              <Route path="doubts" element={<PlaceholderPage title="Doubts" />} />
            </Route>
          </Route>

          {/* Teacher Portal */}
          <Route element={<ProtectedRoute allowedRole="teacher" />}>
            <Route path="/teacher" element={<DashboardLayout role="teacher" />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<TeacherDashboard />} />
              <Route path="attendance" element={<TeacherAttendance />} />
              <Route path="quiz" element={<TeacherQuiz />} />
              <Route path="video-lectures" element={<TeacherVideoLectures />} />
              <Route path="notices" element={<TeacherNotices />} />
              <Route path="study-material" element={<PlaceholderPage title="Notes Upload" />} />
              <Route path="assignments" element={<PlaceholderPage title="Assignment Management" />} />
              <Route path="doubts" element={<PlaceholderPage title="Doubt Section" />} />
            </Route>
          </Route>

          {/* Admin Portal */}
          <Route element={<ProtectedRoute allowedRole="admin" />}>
            <Route path="/admin" element={<DashboardLayout role="admin" />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="notices" element={<AdminNotices />} />
              <Route path="students" element={<PlaceholderPage title="Students Management" />} />
              <Route path="teachers" element={<PlaceholderPage title="Teachers Management" />} />
              <Route path="departments" element={<PlaceholderPage title="Departments" />} />
              <Route path="classes" element={<PlaceholderPage title="Classes" />} />
              <Route path="subjects" element={<PlaceholderPage title="Subjects" />} />
              <Route path="reports" element={<PlaceholderPage title="Reports" />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
