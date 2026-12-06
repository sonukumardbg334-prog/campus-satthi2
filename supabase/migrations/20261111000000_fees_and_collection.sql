-- ============================================================================
-- Fees & Collection Ledger Module (Multi-Tenant RLS)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.fee_demands (
  id TEXT PRIMARY KEY,
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL,
  student_name TEXT NOT NULL,
  student_roll TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('TUITION', 'HOSTEL', 'EXAM', 'LIBRARY', 'TRANSPORT')),
  title TEXT NOT NULL,
  amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  due_date DATE NOT NULL,
  late_fee_per_day NUMERIC(10, 2) NOT NULL DEFAULT 50,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PAID')),
  paid_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  late_fee_paid NUMERIC(10, 2) NOT NULL DEFAULT 0,
  payment_method TEXT CHECK (payment_method IN ('UPI', 'CARD', 'NET_BANKING')),
  transaction_id TEXT,
  receipt_no TEXT,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_fee_demands_inst_roll ON public.fee_demands (institution_id, student_roll);
CREATE INDEX IF NOT EXISTS idx_fee_demands_status ON public.fee_demands (institution_id, status);

ALTER TABLE public.fee_demands ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "fee_demands_select_scoped" ON public.fee_demands;
CREATE POLICY "fee_demands_select_scoped"
  ON public.fee_demands FOR SELECT
  USING (
    institution_id = (
      SELECT p.institution_id FROM public.profiles p WHERE p.id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "fee_demands_manage_admin" ON public.fee_demands;
CREATE POLICY "fee_demands_manage_admin"
  ON public.fee_demands FOR ALL
  USING (
    institution_id = (
      SELECT p.institution_id FROM public.profiles p WHERE p.id = auth.uid()
    )
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role IN ('institution_admin', 'platform_admin')
    )
  )
  WITH CHECK (
    institution_id = (
      SELECT p.institution_id FROM public.profiles p WHERE p.id = auth.uid()
    )
  );
