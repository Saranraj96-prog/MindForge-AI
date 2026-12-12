import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Restore session from localStorage on mount
  useEffect(() => {
    const token = localStorage.getItem('mindforge_token');
    const storedUser = localStorage.getItem('mindforge_user');
    if (token && storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem('mindforge_user');
      }
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (username, password) => {
    setError(null);
    try {
      const data = await authApi.login(username, password);
      localStorage.setItem('mindforge_token', data.access_token);
      localStorage.setItem('mindforge_user', JSON.stringify(data.user));
      setUser(data.user);
      return { success: true, user: data.user };
    } catch (err) {
      const msg = err.response?.data?.detail || 'Login failed. Please check your credentials.';
      setError(msg);
      return { success: false, error: msg };
    }
  }, []);

  const register = useCallback(async (username, email, password, full_name = '') => {
    setError(null);
    try {
      const data = await authApi.register(username, email, password, full_name);
      // User must explicitly log in after creating an account
      return { success: true, user: data.user };
    } catch (err) {
      const msg = err.response?.data?.detail || 'Registration failed. Please try again.';
      setError(msg);
      return { success: false, error: msg };
    }
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    setUser(null);
    setError(null);
  }, []);

  const verifyAccount = useCallback(async () => {
    try {
      await authApi.verify();
      const updated = { ...user, is_verified: true };
      setUser(updated);
      localStorage.setItem('mindforge_user', JSON.stringify(updated));
      return true;
    } catch {
      return false;
    }
  }, [user]);

  const isAuthenticated = !!user;

  // Get initials for avatar
  const getUserInitials = () => {
    if (!user) return '?';
    if (user.full_name && user.full_name.trim()) {
      return user.full_name.trim().split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
    return user.username.slice(0, 2).toUpperCase();
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      error,
      isAuthenticated,
      login,
      register,
      logout,
      verifyAccount,
      getUserInitials,
      setError,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
