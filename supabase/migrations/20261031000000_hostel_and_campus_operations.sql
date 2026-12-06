-- ====================================================================
-- CampusSaathi Section 2: Hostel & Campus Operations Schema + RLS
-- ====================================================================

-- 1. QR Location Tags for Scan-to-Report
CREATE TABLE IF NOT EXISTS public.qr_location_tags (
  id VARCHAR(64) PRIMARY KEY,
  code VARCHAR(64) UNIQUE NOT NULL,
  institution_id VARCHAR(64) NOT NULL,
  building VARCHAR(255) NOT NULL,
  block VARCHAR(100) NOT NULL,
  floor VARCHAR(100) NOT NULL,
  room_or_zone VARCHAR(100) NOT NULL,
  asset_type VARCHAR(50) NOT NULL,
  suggested_category VARCHAR(100) NOT NULL,
  label VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Digital Hostel Gate Pass & Night-Out Leave Requests
CREATE TABLE IF NOT EXISTS public.gate_pass_requests (
  id VARCHAR(64) PRIMARY KEY,
  pass_code VARCHAR(64) UNIQUE NOT NULL,
  institution_id VARCHAR(64) NOT NULL,
  student_id VARCHAR(64) NOT NULL,
  student_name VARCHAR(255) NOT NULL,
  student_roll VARCHAR(100) NOT NULL,
  hostel_block VARCHAR(100),
  room_number VARCHAR(50),
  pass_type VARCHAR(32) NOT NULL CHECK (pass_type IN ('DAY_OUTING', 'NIGHT_OUT')),
  destination VARCHAR(255) NOT NULL,
  reason TEXT NOT NULL,
  departure_time TIMESTAMPTZ NOT NULL,
  expected_return_time TIMESTAMPTZ NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'REQUESTED'
    CHECK (status IN ('REQUESTED', 'PARENT_APPROVED', 'WARDEN_APPROVED', 'CHECKED_OUT', 'CHECKED_IN', 'REJECTED')),
  attendance_flag VARCHAR(255),
  disciplinary_flag VARCHAR(255),
  parent_remarks TEXT,
  parent_approved_by VARCHAR(255),
  parent_approved_at TIMESTAMPTZ,
  warden_remarks TEXT,
  warden_approved_by VARCHAR(255),
  warden_approved_at TIMESTAMPTZ,
  checked_out_at TIMESTAMPTZ,
  checked_out_by VARCHAR(255),
  checked_in_at TIMESTAMPTZ,
  checked_in_by VARCHAR(255),
  is_late_return BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Hostel Room Allocation & Inventory Registry
CREATE TABLE IF NOT EXISTS public.hostel_rooms (
  id VARCHAR(64) PRIMARY KEY,
  institution_id VARCHAR(64) NOT NULL,
  hostel_name VARCHAR(255) NOT NULL,
  block VARCHAR(100) NOT NULL,
  floor VARCHAR(100) NOT NULL,
  room_number VARCHAR(50) NOT NULL,
  capacity INT NOT NULL DEFAULT 2,
  occupied_beds INT NOT NULL DEFAULT 0,
  assigned_students JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.room_asset_items (
  id VARCHAR(64) PRIMARY KEY,
  room_id VARCHAR(64) NOT NULL REFERENCES public.hostel_rooms(id) ON DELETE CASCADE,
  institution_id VARCHAR(64) NOT NULL,
  name VARCHAR(100) NOT NULL,
  condition VARCHAR(32) NOT NULL DEFAULT 'GOOD' CHECK (condition IN ('GOOD', 'NEEDS_REPAIR', 'DAMAGED')),
  linked_complaint_id VARCHAR(64),
  last_inspected_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Campus & Hostel Visitor Entry Log
CREATE TABLE IF NOT EXISTS public.visitor_logs (
  id VARCHAR(64) PRIMARY KEY,
  badge_code VARCHAR(64) UNIQUE NOT NULL,
  institution_id VARCHAR(64) NOT NULL,
  visitor_name VARCHAR(255) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  id_type VARCHAR(50) NOT NULL,
  id_last4 VARCHAR(16),
  purpose TEXT NOT NULL,
  host_name VARCHAR(255) NOT NULL,
  host_role_or_dept VARCHAR(255),
  vehicle_number VARCHAR(64),
  valid_until TIMESTAMPTZ NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'CHECKED_IN' CHECK (status IN ('CHECKED_IN', 'CHECKED_OUT')),
  checked_in_at TIMESTAMPTZ DEFAULT NOW(),
  checked_in_by VARCHAR(255) NOT NULL,
  checked_out_at TIMESTAMPTZ,
  checked_out_by VARCHAR(255)
);

-- Enable Row Level Security (Multi-Tenant Isolation by institution_id)
ALTER TABLE public.qr_location_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gate_pass_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hostel_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_asset_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visitor_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "tenant_isolation_qr_tags" ON public.qr_location_tags
  FOR ALL USING (institution_id = current_setting('app.current_institution_id', true));

CREATE POLICY "tenant_isolation_gate_passes" ON public.gate_pass_requests
  FOR ALL USING (institution_id = current_setting('app.current_institution_id', true));

CREATE POLICY "tenant_isolation_hostel_rooms" ON public.hostel_rooms
  FOR ALL USING (institution_id = current_setting('app.current_institution_id', true));

CREATE POLICY "tenant_isolation_room_assets" ON public.room_asset_items
  FOR ALL USING (institution_id = current_setting('app.current_institution_id', true));

CREATE POLICY "tenant_isolation_visitor_logs" ON public.visitor_logs
  FOR ALL USING (institution_id = current_setting('app.current_institution_id', true));
