import { createContext, useContext, useState, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import api from './api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const readUser = () => {
  try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(readUser());

  const persist = (res) => {
    if (res.success && res.data.token) {
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setToken(res.data.token);
      setUser(res.data.user);
    }
    return res;
  };
  const login = useCallback(async (c) => persist(await api.login(c)), []);
  const register = useCallback(async (d) => persist(await api.register(d)), []);
  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ token, user, isAuthenticated: !!token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function RequireAuth({ admin, children }) {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (admin && (!user || user.role !== 'admin')) {
    alert('Access denied. Admin privileges required.');
    return <Navigate to="/" replace />;
  }
  return children;
}
