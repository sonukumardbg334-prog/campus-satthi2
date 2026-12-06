import React from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authenticateUser, authorizeRoles } from '../../lib/authMiddleware';
import { Button } from '../ui/Button';
import type { UserRole } from '../../types';

interface ProtectedRouteProps {
  allowedRoles: readonly UserRole[];
  redirectTo?: string;
  children?: React.ReactNode;
}

const ROLE_HOME_ROUTES: Record<UserRole, string> = {
  student: '/app/student',
  warden: '/app/warden',
  maintenance: '/app/maintenance',
  teacher: '/app/teacher',
  parent: '/app/parent',
  institution_admin: '/app/admin',
  platform_admin: '/app/superadmin',
  mess_manager: '/app/mess',
  CANTEEN_MANAGER: '/app/canteen/dashboard',
  staff: '/app/visitors',
};

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  allowedRoles,
  redirectTo,
  children,
}) => {
  const { user, role, institution, isAuthenticated, isLoadingAuth } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const auth = authenticateUser({ user, isLoadingAuth });

  if (auth.loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
      </div>
    );
  }

  if (!isAuthenticated || !auth.authenticated || !auth.user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const roleCheck = authorizeRoles(allowedRoles)(auth.user, institution?.id);
  if (!roleCheck.authorized) {
    if (redirectTo) {
      return <Navigate to={redirectTo} replace />;
    }

    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-rose-500/30 bg-slate-900/85 p-6 text-center space-y-4 backdrop-blur-md shadow-xl">
          <div className="mx-auto w-12 h-12 rounded-full bg-rose-500/15 text-rose-400 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-white">403 — Access Denied</h2>
          <p className="text-xs text-slate-300">
            {roleCheck.reason || 'You do not have permission to view this page.'}
          </p>
          <p className="text-[11px] text-slate-400">
            Permitted roles: {allowedRoles.join(', ')}
          </p>
          <Button
            size="sm"
            variant="teal"
            onClick={() => navigate(ROLE_HOME_ROUTES[role] || '/app/student')}
            leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
          >
            Return to My Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return children ? <>{children}</> : <Outlet />;
};
