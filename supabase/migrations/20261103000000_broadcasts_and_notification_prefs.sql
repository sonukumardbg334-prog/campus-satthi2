-- ====================================================================
-- CampusSaathi Section 5: Campus Broadcasts & Notification Preferences
-- ====================================================================

CREATE TABLE IF NOT EXISTS public.campus_broadcasts (
  id VARCHAR(64) PRIMARY KEY,
  institution_id VARCHAR(64) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  severity VARCHAR(20) NOT NULL CHECK (severity IN ('INFO', 'ADVISORY', 'URGENT', 'EMERGENCY')),
  target_roles JSONB NOT NULL DEFAULT '"ALL"'::jsonb,
  target_hostel_block VARCHAR(100),
  sender_name VARCHAR(255) NOT NULL,
  sender_role VARCHAR(50) NOT NULL,
  acknowledged_by JSONB NOT NULL DEFAULT '[]'::jsonb,
  dismissed_by JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.campus_broadcasts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "tenant_isolation_campus_broadcasts" ON public.campus_broadcasts
  FOR ALL USING (institution_id = current_setting('app.current_institution_id', true));
