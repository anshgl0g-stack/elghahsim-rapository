import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await api.get('/api/auth/me');
      setUser(res.data);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password) => {
    setError(null);
    try {
      const res = await api.post('/api/auth/login', { username, password });
      setUser(res.data.user);
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.error || 'Login failed';
      setError(msg);
      throw new Error(msg);
    }
  };

  const googleLogin = async (googleId, email, name, avatar) => {
    setError(null);
    try {
      const res = await api.post('/api/auth/google', { googleId, email, name, avatar });
      setUser(res.data.user);
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.error || 'Google login failed';
      setError(msg);
      throw new Error(msg);
    }
  };

  const register = async (data) => {
    setError(null);
    try {
      const res = await api.post('/api/auth/register', data);
      setUser(res.data.user);
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.error || 'Registration failed';
      setError(msg);
      throw new Error(msg);
    }
  };

  const logout = async () => {
    try {
      await api.post('/api/auth/logout');
    } finally {
      setUser(null);
    }
  };

  const updateProfile = async (updates) => {
    setError(null);
    try {
      const res = await api.put('/api/auth/profile', updates);
      setUser(res.data.user);
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.error || 'Update failed';
      setError(msg);
      throw new Error(msg);
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    setError(null);
    try {
      await api.post('/api/auth/change-password', { currentPassword, newPassword });
    } catch (err) {
      const msg = err.response?.data?.error || 'Password change failed';
      setError(msg);
      throw new Error(msg);
    }
  };

  const value = {
    user,
    loading,
    error,
    login,
    googleLogin,
    register,
    logout,
    updateProfile,
    changePassword,
    isAuthenticated: !!user,
    isAdmin: user?.username === 'elghashim'
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}