import {
  verifyToken,
  authorizeRoles,
  type ApiRequest,
  type ApiResponse,
  type RouteMiddleware,
} from '../middleware/auth';

const createDashboardHandler = (dashboardName: string): RouteMiddleware => {
  return (req, res) => {
    res.status(200).json({
      dashboard: dashboardName,
      user: req.user,
      timestamp: new Date().toISOString(),
    });
  };
};

export const DASHBOARD_ROUTES: Record<string, RouteMiddleware[]> = {
  '/api/dashboard/admin': [
    verifyToken,
    authorizeRoles('institution_admin', 'platform_admin'),
    createDashboardHandler('admin'),
  ],
  '/api/dashboard/teacher': [
    verifyToken,
    authorizeRoles('teacher'),
    createDashboardHandler('teacher'),
  ],
  '/api/dashboard/student': [
    verifyToken,
    authorizeRoles('student'),
    createDashboardHandler('student'),
  ],
  '/api/dashboard/warden': [
    verifyToken,
    authorizeRoles('warden'),
    createDashboardHandler('warden'),
  ],
  '/api/dashboard/parent': [
    verifyToken,
    authorizeRoles('parent'),
    createDashboardHandler('parent'),
  ],
};

export async function executeDashboardRoute(
  path: keyof typeof DASHBOARD_ROUTES | string,
  req: ApiRequest,
  res: ApiResponse
): Promise<void> {
  const chain = DASHBOARD_ROUTES[path];
  if (!chain) {
    res.status(404).json({ error: `Dashboard route "${path}" not found.` });
    return;
  }

  let idx = 0;
  const next = async (): Promise<void> => {
    const mw = chain[idx++];
    if (!mw) return;
    await mw(req, res, next);
  };
  await next();
}
