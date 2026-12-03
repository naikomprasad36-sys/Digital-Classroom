import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const CARDS = [
  { title: 'Attendance Management', text: 'Mark & manage attendance placeholder (M3)', path: '/teacher/attendance' },
  { title: 'Notes Upload', text: 'Study material upload placeholder', path: '/teacher/study-material' },
  { title: 'Video Lectures', text: 'Video upload placeholder (M4)', path: '/teacher/video-lectures' },
  { title: 'Assignment Management', text: 'Assignments placeholder', path: '/teacher/assignments' },
  { title: 'Quiz Management', text: 'Create & grade quizzes placeholder (M1)', path: '/teacher/quiz' },
  { title: 'Doubt Section', text: 'Student doubts placeholder', path: '/teacher/doubts' },
  { title: 'Notice Board', text: 'Class notice & schedule placeholder (M5)', path: '/teacher/notices' },
];

export default function TeacherDashboard() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome, {user?.name}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {user?.info} • {user?.email}
        </p>
      </div>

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
