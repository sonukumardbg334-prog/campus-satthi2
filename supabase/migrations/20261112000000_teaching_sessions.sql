-- ============================================================================
-- Teaching Sessions Registration Table (Multi-Tenant RLS)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.teaching_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  subject_code TEXT NOT NULL,
  section TEXT,
  scheduled_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_teaching_sessions_inst_teacher
  ON public.teaching_sessions (institution_id, teacher_id);

ALTER TABLE public.teaching_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "teaching_sessions_select_same_institution" ON public.teaching_sessions;
CREATE POLICY "teaching_sessions_select_same_institution"
  ON public.teaching_sessions FOR SELECT
  USING (
    institution_id = (
      SELECT p.institution_id FROM public.profiles p WHERE p.id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "teaching_sessions_insert_teacher_self" ON public.teaching_sessions;
CREATE POLICY "teaching_sessions_insert_teacher_self"
  ON public.teaching_sessions FOR INSERT
  WITH CHECK (
    teacher_id = auth.uid()
    AND institution_id = (
      SELECT p.institution_id FROM public.profiles p WHERE p.id = auth.uid()
    )
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'teacher'
    )
  );
