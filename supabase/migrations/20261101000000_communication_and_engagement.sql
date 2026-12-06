-- ====================================================================
-- CampusSaathi Section 3: Communication & Engagement Schema + RLS
-- ====================================================================

-- 1. SLA Policies per Institution
CREATE TABLE IF NOT EXISTS public.sla_policies (
  institution_id VARCHAR(64) PRIMARY KEY,
  urgent_hours INT NOT NULL DEFAULT 4,
  high_hours INT NOT NULL DEFAULT 12,
  medium_hours INT NOT NULL DEFAULT 24,
  low_hours INT NOT NULL DEFAULT 48,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Notification Channel Preferences & External Alert Dispatch Log
CREATE TABLE IF NOT EXISTS public.notification_channel_preferences (
  user_id VARCHAR(64) PRIMARY KEY,
  institution_id VARCHAR(64) NOT NULL,
  user_name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL,
  whatsapp_phone VARCHAR(64),
  telegram_chat_id VARCHAR(64),
  whatsapp_enabled BOOLEAN DEFAULT FALSE,
  telegram_enabled BOOLEAN DEFAULT FALSE,
  events JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.external_alert_logs (
  id VARCHAR(64) PRIMARY KEY,
  institution_id VARCHAR(64) NOT NULL,
  recipient_user_id VARCHAR(64) NOT NULL,
  recipient_name VARCHAR(255) NOT NULL,
  channel VARCHAR(20) NOT NULL CHECK (channel IN ('WHATSAPP', 'TELEGRAM')),
  destination VARCHAR(128) NOT NULL,
  event_type VARCHAR(64) NOT NULL,
  message_text TEXT NOT NULL,
  delivery_mode VARCHAR(32) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'SENT',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Digital Campus Notice Board & Read Receipts
CREATE TABLE IF NOT EXISTS public.campus_notices (
  id VARCHAR(64) PRIMARY KEY,
  institution_id VARCHAR(64) NOT NULL,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  author_name VARCHAR(255) NOT NULL,
  author_role VARCHAR(50) NOT NULL,
  target_audience VARCHAR(32) NOT NULL,
  priority VARCHAR(20) NOT NULL DEFAULT 'GENERAL',
  attachment_url TEXT,
  attachment_label VARCHAR(255),
  target_recipient_count INT NOT NULL DEFAULT 100,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.notice_read_receipts (
  id VARCHAR(64) PRIMARY KEY,
  notice_id VARCHAR(64) NOT NULL REFERENCES public.campus_notices(id) ON DELETE CASCADE,
  institution_id VARCHAR(64) NOT NULL,
  user_id VARCHAR(64) NOT NULL,
  user_name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL,
  read_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(notice_id, user_id)
);

-- 4. Verified Lost & Found Portal
CREATE TABLE IF NOT EXISTS public.lost_found_items (
  id VARCHAR(64) PRIMARY KEY,
  institution_id VARCHAR(64) NOT NULL,
  kind VARCHAR(10) NOT NULL CHECK (kind IN ('LOST', 'FOUND')),
  title VARCHAR(255) NOT NULL,
  category VARCHAR(64) NOT NULL,
  description TEXT NOT NULL,
  last_seen_zone VARCHAR(255) NOT NULL,
  occurred_at TIMESTAMPTZ NOT NULL,
  photo_url TEXT,
  verification_question TEXT NOT NULL,
  posted_by_user_id VARCHAR(64) NOT NULL,
  posted_by_name VARCHAR(255) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'CLAIM_PENDING', 'VERIFIED_HANDOVER')),
  claimer_user_id VARCHAR(64),
  claimer_name VARCHAR(255),
  claimer_answer TEXT,
  claimed_at TIMESTAMPTZ,
  verified_by_name VARCHAR(255),
  handover_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (Multi-Tenant Isolation)
ALTER TABLE public.sla_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_channel_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.external_alert_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campus_notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notice_read_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lost_found_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "tenant_isolation_sla_policies" ON public.sla_policies
  FOR ALL USING (institution_id = current_setting('app.current_institution_id', true));

CREATE POLICY "tenant_isolation_notif_prefs" ON public.notification_channel_preferences
  FOR ALL USING (institution_id = current_setting('app.current_institution_id', true));

CREATE POLICY "tenant_isolation_external_alerts" ON public.external_alert_logs
  FOR ALL USING (institution_id = current_setting('app.current_institution_id', true));

CREATE POLICY "tenant_isolation_campus_notices" ON public.campus_notices
  FOR ALL USING (institution_id = current_setting('app.current_institution_id', true));

CREATE POLICY "tenant_isolation_notice_receipts" ON public.notice_read_receipts
  FOR ALL USING (institution_id = current_setting('app.current_institution_id', true));

CREATE POLICY "tenant_isolation_lost_found" ON public.lost_found_items
  FOR ALL USING (institution_id = current_setting('app.current_institution_id', true));
