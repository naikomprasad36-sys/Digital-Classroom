import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  CalendarCheck,
  ClipboardList,
  FileQuestion,
  GraduationCap,
  LayoutDashboard,
  Library,
  LogOut,
  Megaphone,
  Menu,
  MessageCircleQuestion,
  School,
  UserCheck,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Separate sidebar menus for each role
const MENUS = {
  student: [
    { label: 'Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
    { label: 'Attendance', path: '/student/attendance', icon: CalendarCheck },
    { label: 'Study Material', path: '/student/study-material', icon: BookOpen },
    { label: 'Video Lectures', path: '/student/video-lectures', icon: Video },
    { label: 'Assignments', path: '/student/assignments', icon: ClipboardList },
    { label: 'Quiz', path: '/student/quiz', icon: FileQuestion },
    { label: 'Doubts', path: '/student/doubts', icon: MessageCircleQuestion },
    { label: 'Notifications', path: '/student/notifications', icon: Bell },
  ],
  teacher: [
    { label: 'Dashboard', path: '/teacher/dashboard', icon: LayoutDashboard },
    { label: 'Attendance', path: '/teacher/attendance', icon: CalendarCheck },
    { label: 'Study Material', path: '/teacher/study-material', icon: BookOpen },
    { label: 'Video Lectures', path: '/teacher/video-lectures', icon: Video },
    { label: 'Assignments', path: '/teacher/assignments', icon: ClipboardList },
    { label: 'Quiz', path: '/teacher/quiz', icon: FileQuestion },
    { label: 'Doubts', path: '/teacher/doubts', icon: MessageCircleQuestion },
    { label: 'Notices', path: '/teacher/notices', icon: Megaphone },
  ],
  admin: [
    { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Students', path: '/admin/students', icon: Users },
    { label: 'Teachers', path: '/admin/teachers', icon: UserCheck },
    { label: 'Departments', path: '/admin/departments', icon: Building2 },
    { label: 'Classes', path: '/admin/classes', icon: School },
    { label: 'Subjects', path: '/admin/subjects', icon: Library },
    { label: 'Notices', path: '/admin/notices', icon: Megaphone },
    { label: 'Reports', path: '/admin/reports', icon: BarChart3 },
  ],
};

export default function DashboardLayout({ role }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = MENUS[role] || [];
  const portalName = `${role.charAt(0).toUpperCase() + role.slice(1)} Portal`;

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const sidebarLinks = (
    <nav aria-label="Sidebar" className="flex-1 space-y-1 overflow-y-auto p-3">
      {links.map(({ label, path, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          onClick={() => setMenuOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${isActive
              ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`
          }
        >
          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Smart College</p>
            <p className="text-xs font-medium text-blue-600">{portalName}</p>
          </div>
        </div>
        {sidebarLinks}
        <div className="border-t border-slate-200 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMenuOpen(false)}
          />
          <aside className="relative z-50 flex w-64 flex-col bg-white shadow-lg">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
              <span className="text-sm font-bold text-slate-900">{portalName}</span>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {sidebarLinks}
          </aside>
        </div>
      )}

      {/* Main Right Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Navbar */}
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMenuOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-700 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-semibold text-slate-900">{portalName}</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-slate-900">{user?.name}</p>
              <p className="text-xs text-slate-500">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
