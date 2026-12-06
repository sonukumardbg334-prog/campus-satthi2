import type { UserProfile, UserRole } from '../types';

export interface AuthenticationResult {
  authenticated: boolean;
  loading: boolean;
  status: 200 | 401;
  user: UserProfile | null;
  reason?: string;
}

export interface AuthorizationResult {
  authorized: boolean;
  status: 200 | 401 | 403;
  reason?: string;
}

/**
 * Upstream authentication verifier.
 * Verifies the user's identity and ensures a populated `user` object is present
 * before downstream `authorizeRoles` checks their role.
 */
export function authenticateUser(context: {
  user?: UserProfile | null;
  token?: string | null;
  isLoadingAuth?: boolean;
  resolveToken?: (token: string) => UserProfile | null;
}): AuthenticationResult {
  if (context.isLoadingAuth) {
    return {
      authenticated: false,
      loading: true,
      status: 401,
      user: null,
      reason: 'Verifying authentication session...',
    };
  }

  let resolvedUser: UserProfile | null = context.user ?? null;

  if (!resolvedUser && context.token && context.resolveToken) {
    const cleanToken = context.token.replace(/^Bearer\s+/i, '').trim();
    if (cleanToken) {
      resolvedUser = context.resolveToken(cleanToken);
    }
  }

  if (!resolvedUser || !resolvedUser.id || !resolvedUser.role) {
    return {
      authenticated: false,
      loading: false,
      status: 401,
      user: null,
      reason: 'Authentication required: invalid or missing user identity.',
    };
  }

  return {
    authenticated: true,
    loading: false,
    status: 200,
    user: resolvedUser,
  };
}

/**
 * Upstream Node/Express-style authentication middleware.
 * Extracts the Bearer token, verifies identity, populates `req.user`,
 * and calls `next()` so downstream `createHttpRoleMiddleware` can authorize.
 */
export function createHttpAuthMiddleware(
  resolveToken: (token: string) => UserProfile | null | Promise<UserProfile | null>
) {
  return async (
    req: {
      headers?: { authorization?: string };
      user?: UserProfile | null;
    },
    res: {
      status: (code: number) => { json: (body: { error: string }) => void };
    },
    next: () => void
  ): Promise<void> => {
    const authHeader = req.headers?.authorization || '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (!token) {
      res.status(401).json({ error: 'Authentication required: missing Bearer token.' });
      return;
    }

    const user = await resolveToken(token);
    if (!user || !user.id || !user.role) {
      res.status(401).json({ error: 'Authentication required: invalid token.' });
      return;
    }

    req.user = user;
    next();
  };
}

export class AuthorizationError extends Error {
  public readonly status: 401 | 403;

  constructor(message: string, status: 401 | 403 = 403) {
    super(message);
    this.name = 'AuthorizationError';
    this.status = status;
  }
}

/**
 * Authorization middleware factory that accepts an array of permitted roles
 * and returns a guard function checking whether the logged-in user has the
 * required permissions (and optional institution_id tenant match).
 */
export function authorizeRoles(permittedRoles: readonly UserRole[]) {
  const allowed = new Set<UserRole>(permittedRoles);

  return (
    user: Pick<UserProfile, 'id' | 'role' | 'is_active' | 'institution_id'> | null | undefined,
    requiredInstitutionId?: string
  ): AuthorizationResult => {
    if (!user) {
      return {
        authorized: false,
        status: 401,
        reason: 'Authentication required: no logged-in user.',
      };
    }

    if (!user.is_active) {
      return {
        authorized: false,
        status: 403,
        reason: 'Forbidden: user account is inactive.',
      };
    }

    if (!allowed.has(user.role)) {
      return {
        authorized: false,
        status: 403,
        reason: `Forbidden: role "${user.role}" is not permitted.`,
      };
    }

    if (
      requiredInstitutionId &&
      user.role !== 'platform_admin' &&
      user.institution_id !== requiredInstitutionId
    ) {
      return {
        authorized: false,
        status: 403,
        reason: 'Forbidden: cross-tenant institution access denied.',
      };
    }

    return { authorized: true, status: 200 };
  };
}

/**
 * Throwing variant of `authorizeRoles` for imperative action guards and store/API calls.
 */
export function requireAuthorizedRoles(permittedRoles: readonly UserRole[]) {
  const check = authorizeRoles(permittedRoles);

  return (
    user: Pick<UserProfile, 'id' | 'role' | 'is_active' | 'institution_id'> | null | undefined,
    requiredInstitutionId?: string
  ): void => {
    const result = check(user, requiredInstitutionId);
    if (!result.authorized) {
      throw new AuthorizationError(
        result.reason || 'Forbidden',
        result.status === 401 ? 401 : 403
      );
    }
  };
}

/**
 * Node/Express-style middleware adapter using `authorizeRoles`.
 */
export function createHttpRoleMiddleware(permittedRoles: readonly UserRole[]) {
  const check = authorizeRoles(permittedRoles);

  return (
    req: {
      user?: Pick<UserProfile, 'id' | 'role' | 'is_active' | 'institution_id'> | null;
      params?: { institutionId?: string };
    },
    res: {
      status: (code: number) => { json: (body: { error: string }) => void };
    },
    next: () => void
  ): void => {
    const result = check(req.user, req.params?.institutionId);
    if (!result.authorized) {
      res.status(result.status).json({ error: result.reason || 'Forbidden' });
      return;
    }
    next();
  };
}
