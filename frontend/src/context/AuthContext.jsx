import { createContext, useContext, useState } from 'react';
// Future M2 backend integration: import api from '../services/api';

const AuthContext = createContext(null);

// Demo accounts for initial UI testing (M2 will replace this with real backend API)
export const DEMO_USERS = {
  student: {
    name: 'Aarav Sharma',
    email: 'student@college.edu',
    password: 'password123',
    role: 'student',
    info: 'Computer Science • Semester 5',
  },
  teacher: {
    name: 'Prof. Priya Nair',
    email: 'teacher@college.edu',
    password: 'password123',
    role: 'teacher',
    info: 'Assistant Professor • CSE',
  },
  admin: {
    name: 'Dr. Rajesh Verma',
    email: 'admin@college.edu',
    password: 'password123',
    role: 'admin',
    info: 'System Administrator',
  },
};

function loadSavedUser() {
  const saved = localStorage.getItem('user') || sessionStorage.getItem('user');
  const token = localStorage.getItem('token') || sessionStorage.getItem('token');
  if (!saved || !token) return null;
  try {
    return JSON.parse(saved);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadSavedUser);

  const login = async ({ email, password, role, rememberMe }) => {
    const demo = DEMO_USERS[role];
    const cleanEmail = email.trim().toLowerCase();

    if (!demo || (cleanEmail !== demo.email && cleanEmail !== role) || password !== demo.password) {
      throw new Error(`Invalid credentials. Demo: ${demo?.email} / ${demo?.password}`);
    }

    // Future M2 code:
    // const res = await api.post('/auth/login', { email, password, role });
    // const { user: loggedUser, token } = res.data;

    const loggedUser = { name: demo.name, email: demo.email, role: demo.role, info: demo.info };
    const token = `demo-token-${role}`;

    const storage = rememberMe ? localStorage : sessionStorage;
    localStorage.clear();
    sessionStorage.clear();
    storage.setItem('user', JSON.stringify(loggedUser));
    storage.setItem('token', token);

    setUser(loggedUser);
    return loggedUser;
  };

  const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: Boolean(user), login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
