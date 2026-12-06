-- ====================================================================
-- CampusSaathi Section 6: Offline Sync Queue & Biometric Sync Logs
-- ====================================================================

CREATE TABLE IF NOT EXISTS public.offline_sync_queue (
  id VARCHAR(64) PRIMARY KEY,
  institution_id VARCHAR(64) NOT NULL,
  action_type VARCHAR(64) NOT NULL,
  summary TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  status VARCHAR(20) NOT NULL DEFAULT 'QUEUED' CHECK (status IN ('QUEUED', 'SYNCED', 'FAILED')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  synced_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.biometric_sync_logs (
  id VARCHAR(64) PRIMARY KEY,
  institution_id VARCHAR(64) NOT NULL,
  device_label VARCHAR(128) NOT NULL,
  imported_count INT NOT NULL DEFAULT 0,
  rejected_count INT NOT NULL DEFAULT 0,
  imported_by VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.offline_sync_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biometric_sync_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "tenant_isolation_offline_queue" ON public.offline_sync_queue
  FOR ALL USING (institution_id = current_setting('app.current_institution_id', true));

CREATE POLICY "tenant_isolation_biometric_logs" ON public.biometric_sync_logs
  FOR ALL USING (institution_id = current_setting('app.current_institution_id', true));
