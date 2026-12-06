-- ============================================================================
-- Training & Placement (T&P) Cell & Drive Tracker (Multi-Tenant RLS)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.placement_drives (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  company_name TEXT NOT NULL,
  role_title TEXT NOT NULL,
  ctc_lpa NUMERIC(6, 2) NOT NULL DEFAULT 0,
  location TEXT NOT NULL,
  min_cgpa NUMERIC(4, 2) NOT NULL DEFAULT 0,
  max_backlogs INT NOT NULL DEFAULT 0,
  eligible_branches TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  drive_date TIMESTAMPTZ,
  apply_deadline TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'CLOSED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.placement_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  drive_id UUID NOT NULL REFERENCES public.placement_drives(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  student_cgpa NUMERIC(4, 2) NOT NULL,
  resume_url TEXT,
  stage TEXT NOT NULL DEFAULT 'APPLIED' CHECK (
    stage IN ('APPLIED', 'APTITUDE', 'TECHNICAL', 'HR', 'SELECTED', 'REJECTED')
  ),
  applied_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (drive_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_placement_drives_inst ON public.placement_drives (institution_id, status);
CREATE INDEX IF NOT EXISTS idx_placement_apps_inst_drive ON public.placement_applications (institution_id, drive_id);
CREATE INDEX IF NOT EXISTS idx_placement_apps_student ON public.placement_applications (student_id);

ALTER TABLE public.placement_drives ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.placement_applications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "placement_drives_select_same_institution" ON public.placement_drives;
CREATE POLICY "placement_drives_select_same_institution"
  ON public.placement_drives FOR SELECT
  USING (
    institution_id = (
      SELECT p.institution_id FROM public.profiles p WHERE p.id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "placement_drives_manage_admin" ON public.placement_drives;
CREATE POLICY "placement_drives_manage_admin"
  ON public.placement_drives FOR ALL
  USING (
    institution_id = (
      SELECT p.institution_id FROM public.profiles p WHERE p.id = auth.uid()
    )
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role IN ('institution_admin', 'platform_admin', 'teacher')
    )
  )
  WITH CHECK (
    institution_id = (
      SELECT p.institution_id FROM public.profiles p WHERE p.id = auth.uid()
    )
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role IN ('institution_admin', 'platform_admin', 'teacher')
    )
  );

DROP POLICY IF EXISTS "placement_apps_select_scoped" ON public.placement_applications;
CREATE POLICY "placement_apps_select_scoped"
  ON public.placement_applications FOR SELECT
  USING (
    institution_id = (
      SELECT p.institution_id FROM public.profiles p WHERE p.id = auth.uid()
    )
    AND (
      student_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = auth.uid()
          AND p.role IN ('institution_admin', 'platform_admin', 'teacher')
      )
    )
  );

DROP POLICY IF EXISTS "placement_apps_insert_student" ON public.placement_applications;
CREATE POLICY "placement_apps_insert_student"
  ON public.placement_applications FOR INSERT
  WITH CHECK (
    student_id = auth.uid()
    AND institution_id = (
      SELECT p.institution_id FROM public.profiles p WHERE p.id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "placement_apps_update_admin" ON public.placement_applications;
CREATE POLICY "placement_apps_update_admin"
  ON public.placement_applications FOR UPDATE
  USING (
    institution_id = (
      SELECT p.institution_id FROM public.profiles p WHERE p.id = auth.uid()
    )
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role IN ('institution_admin', 'platform_admin', 'teacher')
    )
  )
  WITH CHECK (
    institution_id = (
      SELECT p.institution_id FROM public.profiles p WHERE p.id = auth.uid()
    )
  );
