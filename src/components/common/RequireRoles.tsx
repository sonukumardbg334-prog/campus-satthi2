import React from 'react';
import { Navigate, Outlet, useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authorizeRoles } from '../../lib/authMiddleware';
import { Button } from '../ui/Button';
import type { UserRole } from '../../types';

interface RequireRolesProps {
  allowedRoles: readonly UserRole[];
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

export const RequireRoles: React.FC<RequireRolesProps> = ({ allowedRoles, children }) => {
  const { user, role, institution } = useAuth();
  const navigate = useNavigate();

  const check = authorizeRoles(allowedRoles)(user, institution?.id);

  if (!check.authorized) {
    if (check.status === 401) {
      return <Navigate to="/login" replace />;
    }

    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-rose-500/30 bg-slate-900/85 p-6 text-center space-y-4 backdrop-blur-md shadow-xl">
          <div className="mx-auto w-12 h-12 rounded-full bg-rose-500/15 text-rose-400 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-white">403 — Access Denied</h2>
          <p className="text-xs text-slate-300">
            {check.reason || 'You do not have permission to view this page.'}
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
