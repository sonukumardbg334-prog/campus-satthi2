import {
  verifyToken,
  authorizeRoles,
  type ApiRequest,
  type ApiResponse,
  type RouteMiddleware,
} from '../middleware/auth';
import { supabase, isLiveSupabaseConfigured } from '../../src/lib/supabase';

export interface TeachingSessionRecord {
  id: string;
  institution_id: string;
  teacher_id: string;
  title: string;
  subject_code: string;
  section?: string;
  scheduled_at: string;
  created_at: string;
}

const sessionStore: TeachingSessionRecord[] = [];

export function getRegisteredSessions(): TeachingSessionRecord[] {
  return [...sessionStore];
}

export function clearRegisteredSessions(): void {
  sessionStore.length = 0;
}

/**
 * POST /api/sessions handler.
 * Never reads `teacherId` from `req.body`; always extracts the creator/teacher ID
 * from `req.user.id` populated by `verifyToken`.
 */
export const createSessionHandler: RouteMiddleware = async (req, res) => {
  if (!req.user?.id) {
    res.status(401).json({ error: 'Unauthorized: authenticated user required.' });
    return;
  }

  const body = req.body || {};
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const subjectCode = typeof body.subject_code === 'string' ? body.subject_code.trim() : '';
  const section = typeof body.section === 'string' ? body.section.trim() : undefined;
  const scheduledAt =
    typeof body.scheduled_at === 'string' && body.scheduled_at.trim()
      ? body.scheduled_at.trim()
      : new Date().toISOString();

  if (!title || !subjectCode) {
    res.status(400).json({ error: 'title and subject_code are required.' });
    return;
  }

  // Strictly ignore any teacherId / teacher_id passed in req.body; use req.user.id
  const teacherId = req.user.id;
  const institutionId =
    req.user.institution_id ||
    (typeof body.institution_id === 'string' ? body.institution_id : 'inst-1');

  const record: TeachingSessionRecord = {
    id: `sess-${Date.now()}-${sessionStore.length + 1}`,
    institution_id: institutionId,
    teacher_id: teacherId,
    title,
    subject_code: subjectCode,
    section,
    scheduled_at: scheduledAt,
    created_at: new Date().toISOString(),
  };

  if (isLiveSupabaseConfigured && process.env.NODE_ENV !== 'test') {
    const { data, error } = await supabase
      .from('teaching_sessions')
      .insert({
        institution_id: record.institution_id,
        teacher_id: record.teacher_id,
        title: record.title,
        subject_code: record.subject_code,
        section: record.section,
        scheduled_at: record.scheduled_at,
      })
      .select()
      .single();

    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }

    res.status(201).json({ session: data });
    return;
  }

  sessionStore.unshift(record);
  res.status(201).json({ session: record });
};

/**
 * Ordered middleware pipeline for `POST /api/sessions`:
 * 1. `verifyToken` (extracts & verifies JWT, attaches `req.user`)
 * 2. `authorizeRoles(['teacher'])` (verifies `req.user.role === 'teacher'`)
 * 3. `createSessionHandler` (uses `req.user.id` as `teacher_id`, ignoring `req.body.teacherId`)
 */
export const postSessionsRoute: RouteMiddleware[] = [
  verifyToken,
  authorizeRoles(['teacher']),
  createSessionHandler,
];

export async function executePostSessionsRoute(
  req: ApiRequest,
  res: ApiResponse
): Promise<void> {
  let idx = 0;
  const next = async (): Promise<void> => {
    const mw = postSessionsRoute[idx++];
    if (!mw) return;
    await mw(req, res, next);
  };
  await next();
}
