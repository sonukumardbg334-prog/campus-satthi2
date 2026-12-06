-- ====================================================================
-- CampusSaathi Digital Gate Pass & Outpass Management Schema + RLS
-- ====================================================================

CREATE TABLE IF NOT EXISTS public.gate_passes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  pass_type VARCHAR(32) NOT NULL CHECK (pass_type IN ('HOME_VISIT', 'DAY_OUTING', 'MEDICAL', 'NIGHT_OUT')),
  destination VARCHAR(255) NOT NULL,
  reason TEXT NOT NULL,
  out_time TIMESTAMPTZ NOT NULL,
  expected_return_time TIMESTAMPTZ NOT NULL,
  actual_out_time TIMESTAMPTZ,
  actual_in_time TIMESTAMPTZ,
  parent_status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (parent_status IN ('PENDING', 'APPROVED', 'REJECTED')),
  warden_status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (warden_status IN ('PENDING', 'APPROVED', 'REJECTED')),
  gate_status VARCHAR(20) NOT NULL DEFAULT 'NOT_ISSUED' CHECK (gate_status IN ('NOT_ISSUED', 'ACTIVE', 'CHECKED_OUT', 'CHECKED_IN', 'OVERDUE')),
  pass_code VARCHAR(32) UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.gate_passes ENABLE ROW LEVEL SECURITY;

-- Students see their own passes; parents see linked wards; wardens/admins see all in their institution
CREATE POLICY gate_passes_select_policy ON public.gate_passes
  FOR SELECT USING (
    student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.parent_student_links p
      WHERE p.parent_user_id = auth.uid() AND p.student_id = gate_passes.student_id AND p.status = 'APPROVED'
    )
    OR EXISTS (
      SELECT 1 FROM public.institution_memberships m
      WHERE m.user_id = auth.uid()
        AND m.institution_id = gate_passes.institution_id
        AND m.role IN ('warden', 'institution_admin', 'staff')
    )
  );

CREATE POLICY gate_passes_student_insert ON public.gate_passes
  FOR INSERT WITH CHECK (
    student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.institution_memberships m
      WHERE m.user_id = auth.uid() AND m.institution_id = gate_passes.institution_id
    )
  );

CREATE POLICY gate_passes_parent_warden_update ON public.gate_passes
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.parent_student_links p
      WHERE p.parent_user_id = auth.uid() AND p.student_id = gate_passes.student_id AND p.status = 'APPROVED'
    )
    OR EXISTS (
      SELECT 1 FROM public.institution_memberships m
      WHERE m.user_id = auth.uid()
        AND m.institution_id = gate_passes.institution_id
        AND m.role IN ('warden', 'institution_admin', 'staff')
    )
  );
