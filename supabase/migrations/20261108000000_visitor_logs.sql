-- ============================================================================
-- Visitor & Guest Entry Management Module (Multi-Tenant RLS)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.visitor_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  visitor_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  organization TEXT,
  purpose TEXT NOT NULL,
  host_name TEXT NOT NULL,
  vehicle_number TEXT,
  photo_url TEXT,
  entry_code VARCHAR(6) NOT NULL,
  status TEXT NOT NULL DEFAULT 'PRE_APPROVED' CHECK (
    status IN ('PRE_APPROVED', 'PENDING_APPROVAL', 'CHECKED_IN', 'CHECKED_OUT', 'REJECTED')
  ),
  check_in_at TIMESTAMPTZ,
  check_out_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_visitor_logs_inst_status ON public.visitor_logs (institution_id, status);
CREATE INDEX IF NOT EXISTS idx_visitor_logs_entry_code ON public.visitor_logs (institution_id, entry_code);

ALTER TABLE public.visitor_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "visitor_logs_select_same_institution" ON public.visitor_logs;
CREATE POLICY "visitor_logs_select_same_institution"
  ON public.visitor_logs FOR SELECT
  USING (
    institution_id = (
      SELECT p.institution_id FROM public.profiles p WHERE p.id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "visitor_logs_insert_staff" ON public.visitor_logs;
CREATE POLICY "visitor_logs_insert_staff"
  ON public.visitor_logs FOR INSERT
  WITH CHECK (
    institution_id = (
      SELECT p.institution_id FROM public.profiles p WHERE p.id = auth.uid()
    )
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role IN ('institution_admin', 'platform_admin', 'warden', 'teacher', 'staff')
    )
  );

DROP POLICY IF EXISTS "visitor_logs_update_staff" ON public.visitor_logs;
CREATE POLICY "visitor_logs_update_staff"
  ON public.visitor_logs FOR UPDATE
  USING (
    institution_id = (
      SELECT p.institution_id FROM public.profiles p WHERE p.id = auth.uid()
    )
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role IN ('institution_admin', 'platform_admin', 'warden', 'teacher', 'staff')
    )
  )
  WITH CHECK (
    institution_id = (
      SELECT p.institution_id FROM public.profiles p WHERE p.id = auth.uid()
    )
  );
