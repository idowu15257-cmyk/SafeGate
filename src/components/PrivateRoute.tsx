import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface PrivateRouteProps {
  children: React.ReactNode;
}

export const PrivateRoute: React.FC<PrivateRouteProps> = ({ children }) => {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-height-screen flex flex-col items-center justify-center bg-slate-50 p-4 min-h-screen">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent"></div>
        <p className="mt-4 text-sm font-medium text-slate-500">Checking credentials...</p>
      </div>
    );
  }

  // Redirect to login if user is not authenticated or not found in the users table
  if (!user || !profile) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};
