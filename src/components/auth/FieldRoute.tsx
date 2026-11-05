import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface FieldRouteProps {
  children: React.ReactNode;
}

export const FieldRoute: React.FC<FieldRouteProps> = ({ children }) => {
  const { profile, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900 text-white font-mono text-sm">
        Authenticating Field Agent Access...
      </div>
    );
  }

  // Field agents, managers, owners, and super admins can access the field terminal
  const allowedRoles = ['field', 'staff', 'manager', 'owner', 'super_admin'];
  if (!profile || !allowedRoles.includes(profile.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
};
