import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { BookOpenCheck, Eye, EyeOff, GraduationCap, ShieldCheck } from 'lucide-react';
import { DEMO_USERS, useAuth } from '../context/AuthContext';

const ROLES = [
  { id: 'student', label: 'Student', icon: GraduationCap },
  { id: 'teacher', label: 'Teacher', icon: BookOpenCheck },
  { id: 'admin', label: 'Admin', icon: ShieldCheck },
];

export default function Login() {
  const { isAuthenticated, user, login } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');

  if (isAuthenticated && user) {
    return <Navigate to={`/${user.role}/dashboard`} replace />;
  }

  const fillDemo = () => {
    if (!role) return;
    setEmail(DEMO_USERS[role].email);
    setPassword(DEMO_USERS[role].password);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!role) {
      setError('Please select a role (Student, Teacher, or Admin) first.');
      return;
    }

    try {
      const loggedUser = await login({ email, password, role, rememberMe });
      navigate(`/${loggedUser.role}/dashboard`, { replace: true });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white">
            <GraduationCap className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-3 text-xl font-bold text-slate-900">
            Smart College System
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Select your role and sign in to continue
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {/* Role Selection */}
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-slate-700">
              Select Role
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {ROLES.map(({ id, label, icon: Icon }) => (
                <label
                  key={id}
                  className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border p-3 text-sm font-medium ${
                    role === id
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={id}
                    checked={role === id}
                    onChange={() => {
                      setRole(id);
                      setError('');
                    }}
                    className="visually-hidden"
                  />
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {/* Email / Username */}
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">
              Email or Username
            </label>
            <input
              id="email"
              name="email"
              type="text"
              autoComplete="username"
              spellCheck={false}
              autoCapitalize="none"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. student@college.edu"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600"
            />
          </div>

          {/* Password */}
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-700">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-3.5 pr-10 text-sm focus:border-blue-600"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-2 flex items-center text-slate-500 hover:text-slate-800"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <div className="flex items-center gap-2">
            <input
              id="rememberMe"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 accent-blue-600"
            />
            <label htmlFor="rememberMe" className="text-sm text-slate-700">
              Remember me
            </label>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Login
          </button>
        </form>

        {/* Demo Credentials */}
        <div className="mt-5 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
          <div className="flex items-center justify-between">
            <span className="font-semibold">Demo Login:</span>
            {role && (
              <button
                type="button"
                onClick={fillDemo}
                className="font-semibold text-blue-600 hover:underline"
              >
                Fill {role} details
              </button>
            )}
          </div>
          <p className="mt-1">
            {role
              ? `${DEMO_USERS[role].email} / ${DEMO_USERS[role].password}`
              : 'Select a role above to view demo credentials.'}
          </p>
        </div>
      </div>
    </div>
  );
}
