import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const CARDS = [
  { title: 'Total Students', text: 'Student management placeholder', path: '/admin/students' },
  { title: 'Total Teachers', text: 'Teacher management placeholder', path: '/admin/teachers' },
  { title: 'Departments', text: 'Departments placeholder', path: '/admin/departments' },
  { title: 'Classes', text: 'Classes placeholder', path: '/admin/classes' },
  { title: 'Subjects', text: 'Subjects placeholder', path: '/admin/subjects' },
  { title: 'Reports', text: 'Reports placeholder', path: '/admin/reports' },
  { title: 'Notice Management', text: 'Notice & scheduled notification placeholder (M5)', path: '/admin/notices' },
];

export default function AdminDashboard() {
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
