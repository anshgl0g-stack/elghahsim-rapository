import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loading from './Loading';

export default function AdminRoute({ children }) {
  const { isAdmin, loading } = useAuth();

  if (loading) {
    return <Loading size="lg" />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}