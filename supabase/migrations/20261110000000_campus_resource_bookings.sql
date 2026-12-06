-- ============================================================================
-- Lab & Sports/Facility Slot Booking Module (Multi-Tenant RLS)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.campus_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  resource_type TEXT NOT NULL CHECK (resource_type IN ('LAB', 'HALL', 'SPORTS', 'EQUIPMENT')),
  location TEXT NOT NULL,
  capacity_or_qty INT NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.resource_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  resource_id UUID NOT NULL REFERENCES public.campus_resources(id) ON DELETE CASCADE,
  booked_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  booking_date DATE NOT NULL,
  time_slot TEXT NOT NULL,
  purpose TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'CONFIRMED' CHECK (status IN ('CONFIRMED', 'CANCELLED', 'COMPLETED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Prevent duplicate active bookings for the same resource + date + time_slot
CREATE UNIQUE INDEX IF NOT EXISTS idx_resource_bookings_no_double_book
  ON public.resource_bookings (resource_id, booking_date, time_slot)
  WHERE status = 'CONFIRMED';

ALTER TABLE public.campus_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resource_bookings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "campus_resources_select_same_institution" ON public.campus_resources;
CREATE POLICY "campus_resources_select_same_institution"
  ON public.campus_resources FOR SELECT
  USING (
    institution_id = (
      SELECT p.institution_id FROM public.profiles p WHERE p.id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "campus_resources_manage_admin" ON public.campus_resources;
CREATE POLICY "campus_resources_manage_admin"
  ON public.campus_resources FOR ALL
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

DROP POLICY IF EXISTS "resource_bookings_select_same_institution" ON public.resource_bookings;
CREATE POLICY "resource_bookings_select_same_institution"
  ON public.resource_bookings FOR SELECT
  USING (
    institution_id = (
      SELECT p.institution_id FROM public.profiles p WHERE p.id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "resource_bookings_insert_same_institution" ON public.resource_bookings;
CREATE POLICY "resource_bookings_insert_same_institution"
  ON public.resource_bookings FOR INSERT
  WITH CHECK (
    booked_by = auth.uid()
    AND institution_id = (
      SELECT p.institution_id FROM public.profiles p WHERE p.id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "resource_bookings_update_own_or_admin" ON public.resource_bookings;
CREATE POLICY "resource_bookings_update_own_or_admin"
  ON public.resource_bookings FOR UPDATE
  USING (
    institution_id = (
      SELECT p.institution_id FROM public.profiles p WHERE p.id = auth.uid()
    )
    AND (
      booked_by = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = auth.uid()
          AND p.role IN ('institution_admin', 'platform_admin')
      )
    )
  );
