-- ====================================================================
-- CampusSaathi Section 4: Mess Meal Skip & Campus Events Schema + RLS
-- ====================================================================

-- 1. Mess Meal Skip & Rebate Records
CREATE TABLE IF NOT EXISTS public.meal_skip_records (
  id VARCHAR(64) PRIMARY KEY,
  institution_id VARCHAR(64) NOT NULL,
  student_id VARCHAR(64) NOT NULL,
  student_name VARCHAR(255) NOT NULL,
  student_roll VARCHAR(100) NOT NULL,
  meal_date DATE NOT NULL,
  meal_type VARCHAR(20) NOT NULL CHECK (meal_type IN ('BREAKFAST', 'LUNCH', 'SNACKS', 'DINNER')),
  rebate_amount INT NOT NULL DEFAULT 50,
  bypass_cutoff_used BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(institution_id, student_id, meal_date, meal_type)
);

-- 2. Campus Events, Workshops & Clubs
CREATE TABLE IF NOT EXISTS public.campus_events (
  id VARCHAR(64) PRIMARY KEY,
  institution_id VARCHAR(64) NOT NULL,
  title VARCHAR(255) NOT NULL,
  club_name VARCHAR(255) NOT NULL,
  category VARCHAR(50) NOT NULL,
  description TEXT NOT NULL,
  event_date TIMESTAMPTZ NOT NULL,
  venue VARCHAR(255) NOT NULL,
  capacity INT NOT NULL DEFAULT 100,
  registration_deadline TIMESTAMPTZ NOT NULL,
  organizer_name VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.event_registrations (
  id VARCHAR(64) PRIMARY KEY,
  event_id VARCHAR(64) NOT NULL REFERENCES public.campus_events(id) ON DELETE CASCADE,
  institution_id VARCHAR(64) NOT NULL,
  student_id VARCHAR(64) NOT NULL,
  student_name VARCHAR(255) NOT NULL,
  student_roll VARCHAR(100) NOT NULL,
  qr_pass_code VARCHAR(64) UNIQUE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'REGISTERED' CHECK (status IN ('REGISTERED', 'CHECKED_IN')),
  certificate_id VARCHAR(64),
  checked_in_at TIMESTAMPTZ,
  registered_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(event_id, student_id)
);

-- Enable Row Level Security (Multi-Tenant Isolation)
ALTER TABLE public.meal_skip_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campus_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "tenant_isolation_meal_skips" ON public.meal_skip_records
  FOR ALL USING (institution_id = current_setting('app.current_institution_id', true));

CREATE POLICY "tenant_isolation_campus_events" ON public.campus_events
  FOR ALL USING (institution_id = current_setting('app.current_institution_id', true));

CREATE POLICY "tenant_isolation_event_registrations" ON public.event_registrations
  FOR ALL USING (institution_id = current_setting('app.current_institution_id', true));
