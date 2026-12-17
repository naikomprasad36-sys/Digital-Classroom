
import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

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
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password,
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Login failed');
    }

    const loggedUser = data.user;
    const token = data.token;

    if (!loggedUser || !token) {
      throw new Error('Invalid response from server');
    }

    if (loggedUser.role !== role) {
      throw new Error(`This account belongs to ${loggedUser.role}, not ${role}`);
    }

    localStorage.removeItem('user');
    localStorage.removeItem('token');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('token');

    const storage = rememberMe ? localStorage : sessionStorage;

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
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}