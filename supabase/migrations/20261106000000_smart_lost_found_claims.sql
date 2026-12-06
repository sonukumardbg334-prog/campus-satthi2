-- ====================================================================
-- CampusSaathi Smart Campus Lost & Found + Claims Schema + RLS
-- ====================================================================

CREATE TABLE IF NOT EXISTS public.lost_found_items (
  id VARCHAR(64) PRIMARY KEY,
  institution_id VARCHAR(64) NOT NULL,
  reporter_id VARCHAR(64) NOT NULL,
  report_type VARCHAR(10) NOT NULL CHECK (report_type IN ('LOST', 'FOUND')),
  title VARCHAR(255) NOT NULL,
  category VARCHAR(64) NOT NULL,
  location VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  verification_hint TEXT NOT NULL,
  image_url TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'OPEN'
    CHECK (status IN ('OPEN', 'MATCH_SUGGESTED', 'CLAIMED', 'CLOSED')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.lost_found_claims (
  id VARCHAR(64) PRIMARY KEY,
  institution_id VARCHAR(64) NOT NULL,
  item_id VARCHAR(64) NOT NULL REFERENCES public.lost_found_items(id) ON DELETE CASCADE,
  claimant_id VARCHAR(64) NOT NULL,
  proof_answer TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.lost_found_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lost_found_claims ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "tenant_isolation_lost_found" ON public.lost_found_items;
CREATE POLICY "tenant_isolation_lost_found" ON public.lost_found_items
  FOR ALL USING (institution_id = current_setting('app.current_institution_id', true));

CREATE POLICY "tenant_isolation_lost_found_claims" ON public.lost_found_claims
  FOR ALL USING (institution_id = current_setting('app.current_institution_id', true));
