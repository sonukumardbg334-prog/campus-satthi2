import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authenticateUser } from '../../lib/authMiddleware';

/**
 * Upstream authentication route guard.
 * Verifies user identity and waits for AuthContext hydration so `user` is
 * populated before downstream `RequireRoles` checks role permissions.
 */
export const RequireAuth: React.FC = () => {
  const { user, isLoadingAuth } = useAuth();
  const location = useLocation();

  const auth = authenticateUser({ user, isLoadingAuth });

  if (auth.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-200">
        <div className="flex items-center gap-2.5 text-sm font-medium">
          <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
          <span>Verifying session...</span>
        </div>
      </div>
    );
  }

  if (!auth.authenticated || !auth.user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
};
