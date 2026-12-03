import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const CARDS = [
  { title: 'Attendance Summary', text: 'Attendance placeholder (M3)', path: '/student/attendance' },
  { title: 'Study Materials', text: 'Study material placeholder', path: '/student/study-material' },
  { title: 'Video Lectures', text: 'Video lectures placeholder (M4)', path: '/student/video-lectures' },
  { title: 'Assignments', text: 'Assignments placeholder', path: '/student/assignments' },
  { title: 'Quiz', text: 'Online quiz placeholder (M1)', path: '/student/quiz' },
  { title: 'Notifications', text: 'Notices & notifications placeholder (M5)', path: '/student/notifications' },
];

export default function StudentDashboard() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      {/* Welcome & Profile Summary */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome, {user?.name}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {user?.info} • {user?.email}
        </p>
      </div>

      {/* Module Placeholders */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CARDS.map((card) => (
          <div key={card.path} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-base font-semibold text-slate-900">{card.title}</h2>
            <p className="mt-1 text-sm text-slate-500">{card.text}</p>
            <Link
              to={card.path}
              className="mt-4 inline-block text-sm font-medium text-blue-600 hover:underline"
            >
              Open →
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
