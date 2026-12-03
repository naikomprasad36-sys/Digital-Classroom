import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Unauthorized() {
  const { user, logout } = useAuth();
  const home = user ? `/${user.role}/dashboard` : '/login';

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <h1 className="text-2xl font-bold text-slate-900">Unauthorized Access</h1>
        <p className="mt-2 text-sm text-slate-600">
          You do not have permission to open this page.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to={home} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white">
            My Dashboard
          </Link>
          {user && (
            <button
              type="button"
              onClick={logout}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Logout
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
