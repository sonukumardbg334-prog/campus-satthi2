/// <reference types="node" />
import crypto from 'node:crypto';
import type { UserRole } from '../../src/types';

export interface AuthenticatedRequestUser {
  id: string;
  role: UserRole;
  institution_id?: string;
}

export interface ApiRequest {
  headers?: Record<string, string | undefined>;
  body?: Record<string, unknown>;
  user?: AuthenticatedRequestUser;
}

export interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (body: unknown) => void;
}

export type NextFunction = () => void | Promise<void>;
export type RouteMiddleware = (
  req: ApiRequest,
  res: ApiResponse,
  next: NextFunction
) => void | Promise<void>;

const getJwtSecret = (): string =>
  (typeof process !== 'undefined' && process.env?.JWT_SECRET) ||
  'campussaathi-dev-jwt-secret';

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((input.length + 3) % 4);
  return Buffer.from(padded, 'base64').toString('utf8');
}

/**
 * Signs an HS256 JWT token for testing or backend session issuance.
 */
export function signJwtToken(
  payload: { id: string; role: UserRole; institution_id?: string },
  expiresInSeconds = 3600
): string {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const nowSec = Math.floor(Date.now() / 1000);
  const body = base64UrlEncode(
    JSON.stringify({
      ...payload,
      iat: nowSec,
      exp: nowSec + expiresInSeconds,
    })
  );
  const signature = base64UrlEncode(
    crypto.createHmac('sha256', getJwtSecret()).update(`${header}.${body}`).digest()
  );
  return `${header}.${body}.${signature}`;
}

/**
 * Upstream Authentication Middleware (`verifyToken` / `protect`).
 * Extracts & verifies the Bearer JWT from the Authorization header,
 * attaches `{ id, role, institution_id }` to `req.user`, and passes control via `next()`.
 */
export const verifyToken: RouteMiddleware = (req, res, next) => {
  const rawHeader = req.headers?.authorization || req.headers?.Authorization;
  if (!rawHeader || !rawHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: missing Bearer token.' });
    return;
  }

  const token = rawHeader.slice('Bearer '.length).trim();
  const parts = token.split('.');
  if (parts.length !== 3) {
    res.status(401).json({ error: 'Unauthorized: malformed JWT token.' });
    return;
  }

  const [headerB64, payloadB64, sigB64] = parts;
  const expectedSig = base64UrlEncode(
    crypto.createHmac('sha256', getJwtSecret()).update(`${headerB64}.${payloadB64}`).digest()
  );

  const sigBuf = Buffer.from(sigB64);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    res.status(401).json({ error: 'Unauthorized: invalid JWT signature.' });
    return;
  }

  let decoded: { id?: string; sub?: string; role?: UserRole; institution_id?: string; exp?: number };
  try {
    decoded = JSON.parse(base64UrlDecode(payloadB64));
  } catch {
    res.status(401).json({ error: 'Unauthorized: invalid JWT payload.' });
    return;
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof decoded.exp === 'number' && decoded.exp <= nowSec) {
    res.status(401).json({ error: 'Unauthorized: JWT token has expired.' });
    return;
  }

  const userId = decoded.id || decoded.sub;
  if (!userId || !decoded.role) {
    res.status(401).json({ error: 'Unauthorized: token missing user id or role.' });
    return;
  }

  req.user = {
    id: userId,
    role: decoded.role,
    institution_id: decoded.institution_id,
  };

  return next();
};

export const protect = verifyToken;

/**
 * Downstream Role Authorization Middleware (`authorizeRoles`).
 * Runs strictly after `verifyToken` / `protect` so `req.user` is already populated.
 * Supports both variadic (`authorizeRoles('institution_admin', 'teacher')`) and
 * array (`authorizeRoles(['teacher'])`) signatures.
 */
export function authorizeRoles(
  ...allowedRoles: Array<UserRole | readonly UserRole[]>
): RouteMiddleware {
  const flatRoles = allowedRoles.flat() as UserRole[];
  const permitted = new Set<UserRole>(flatRoles);

  return (req, res, next) => {
    if (!req.user?.role) {
      res.status(401).json({ error: 'Unauthorized: authentication middleware must populate req.user.role first.' });
      return;
    }

    if (!permitted.has(req.user.role)) {
      res.status(403).json({
        error: `Forbidden: role "${req.user.role}" is not permitted to access this resource.`,
      });
      return;
    }

    return next();
  };
}
