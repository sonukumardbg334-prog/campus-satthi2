-- ====================================================================
-- CampusSaathi Demo Seed Data (Fictional higher-ed institutions)
-- ====================================================================

-- 1. Institutions
INSERT INTO public.institutions (id, code, name, type, official_email, phone, state, city, campus_count, website, status)
VALUES 
  ('11111111-1111-1111-1111-111111111111', 'KC-ASR', 'Khalsa College of Engineering & Technology', 'Autonomous Institute', 'admin@khalsacollege.edu.in', '+91 183 225 8097', 'Punjab', 'Amritsar', 2, 'https://khalsacollege.edu.in', 'APPROVED'),
  ('22222222-2222-2222-2222-222222222222', 'LPU-PB', 'Lovely Professional University', 'Private University', 'campus@lpu.co.in', '+91 1824 517000', 'Punjab', 'Phagwara', 1, 'https://lpu.in', 'APPROVED'),
  ('33333333-3333-3333-3333-333333333333', 'IITD', 'Indian Institute of Technology Delhi', 'Institute of National Importance', 'office@iitd.ac.in', '+91 11 2659 7135', 'Delhi', 'New Delhi', 1, 'https://iitd.ac.in', 'APPROVED'),
  ('44444444-4444-4444-4444-444444444444', 'GNDU-ASR', 'Guru Nanak Dev University', 'State University', 'registrar@gndu.ac.in', '+91 183 2258802', 'Punjab', 'Amritsar', 1, 'https://gndu.ac.in', 'PENDING_APPROVAL')
ON CONFLICT (id) DO NOTHING;

-- 2. Campuses
INSERT INTO public.campuses (id, institution_id, name, code, city, state)
VALUES
  ('c1111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'Main Heritage Campus', 'KHC-MAIN', 'Amritsar', 'Punjab'),
  ('c1111111-2222-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'North Technology Block', 'KHC-TECH', 'Amritsar', 'Punjab')
ON CONFLICT (id) DO NOTHING;

-- 3. Departments
INSERT INTO public.departments (id, institution_id, name, code, description)
VALUES
  ('d1111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'Computer Science & Engineering', 'CSE', 'School of Computer Science & Applied AI'),
  ('d2222222-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'Electrical & Electronics Engineering', 'EEE', 'Department of Electrical Engineering'),
  ('d3333333-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'Estate & Campus Maintenance', 'MAINT', 'Facility, Hostel & Infrastructure Maintenance')
ON CONFLICT (id) DO NOTHING;

-- 4. Hostels & Blocks
INSERT INTO public.hostels (id, institution_id, name, gender, capacity)
VALUES
  ('h1111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'Bhagat Singh Boys Hostel', 'BOYS', 350),
  ('h2222222-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'Kalpana Chawla Girls Hostel', 'GIRLS', 300)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.hostel_blocks (id, hostel_id, name, total_floors)
VALUES
  ('b1111111-1111-1111-1111-111111111111', 'h1111111-1111-1111-1111-111111111111', 'Block A (Aryabhata Wing)', 4),
  ('b2222222-1111-1111-1111-111111111111', 'h1111111-1111-1111-1111-111111111111', 'Block B (Ramanujan Wing)', 4)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.hostel_rooms (id, block_id, room_number, floor_number, capacity, occupied_count)
VALUES
  ('r1111111-1111-1111-1111-111111111111', 'b1111111-1111-1111-1111-111111111111', 'A-204', 2, 2, 2),
  ('r2222222-1111-1111-1111-111111111111', 'b1111111-1111-1111-1111-111111111111', 'A-305', 3, 2, 1)
ON CONFLICT (id) DO NOTHING;

-- 5. Mess Menus
INSERT INTO public.mess_menus (institution_id, day_of_week, meal_type, menu_items, dietary_notes)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'Monday', 'BREAKFAST', 'Aloo Paratha, Curd, Mint Chutney, Boiled Eggs / Banana, Tea / Coffee', 'Pure Desi Ghee preparation on request'),
  ('11111111-1111-1111-1111-111111111111', 'Monday', 'LUNCH', 'Dal Makhani, Seasonal Mix Veg, Jeera Rice, Tandoori Roti, Salad & Boondi Raita', 'Jain food counter available'),
  ('11111111-1111-1111-1111-111111111111', 'Monday', 'SNACKS', 'Veg Samosa (2 pcs), Green Chutney, Masala Chai', 'Served hot from 4:30 PM to 6:00 PM'),
  ('11111111-1111-1111-1111-111111111111', 'Monday', 'DINNER', 'Shahi Paneer / Chicken Curry, Yellow Dal Tadka, Steam Rice, Chapati, Gulab Jamun', 'Special dessert night')
ON CONFLICT DO NOTHING;

-- 6. Smart Canteen Menu Seed Data (Khalsa College)
INSERT INTO public.canteen_items (institution_id, name, category, price, prep_time_mins, is_veg, is_available)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'Punjabi Samosa (2 pcs)', 'Snacks', 25.00, 5, TRUE, TRUE),
  ('11111111-1111-1111-1111-111111111111', 'Amritsari Paneer Kulcha', 'Meals', 85.00, 12, TRUE, TRUE),
  ('11111111-1111-1111-1111-111111111111', 'Classic Cold Coffee', 'Beverages', 60.00, 5, TRUE, TRUE),
  ('11111111-1111-1111-1111-111111111111', 'Adrak Masala Chai', 'Beverages', 20.00, 4, TRUE, TRUE),
  ('11111111-1111-1111-1111-111111111111', 'Rajma Chawal Bowl', 'Meals', 75.00, 10, TRUE, TRUE),
  ('11111111-1111-1111-1111-111111111111', 'Deluxe College Veg Thali', 'Meals', 110.00, 15, TRUE, TRUE),
  ('11111111-1111-1111-1111-111111111111', 'Samosa + Masala Chai Combo', 'Combos', 40.00, 6, TRUE, TRUE),
  ('11111111-1111-1111-1111-111111111111', 'Chicken Kathi Roll', 'Snacks', 95.00, 12, FALSE, TRUE)
ON CONFLICT DO NOTHING;

-- 7. Training & Placement (T&P) Drives Seed Data
INSERT INTO public.placement_drives (
  institution_id, company_name, role_title, ctc_lpa, location, min_cgpa, max_backlogs, eligible_branches, drive_date, apply_deadline, status
)
VALUES
  (
    '11111111-1111-1111-1111-111111111111',
    'Razorpay Technologies',
    'Software Development Engineer - I',
    14.50,
    'Bengaluru (Hybrid)',
    8.00,
    0,
    ARRAY['Computer Science & Engineering', 'Computer Science & AI', 'Electronics & Communication'],
    '2026-12-22T09:30:00Z',
    '2026-12-18T23:59:00Z',
    'OPEN'
  ),
  (
    '11111111-1111-1111-1111-111111111111',
    'Zoho Corporation',
    'Full-Stack Developer',
    9.20,
    'Chennai / Hybrid',
    7.00,
    1,
    ARRAY['Computer Science & Engineering', 'Computer Science & AI', 'Information Technology'],
    '2026-12-24T10:00:00Z',
    '2026-12-20T23:59:00Z',
    'OPEN'
  ),
  (
    '11111111-1111-1111-1111-111111111111',
    'Deloitte USI',
    'QA & Data Analyst',
    7.60,
    'Hyderabad / Gurugram',
    6.50,
    0,
    ARRAY['Computer Science & Engineering', 'Electronics & Communication', 'Information Technology'],
    '2026-12-27T09:00:00Z',
    '2026-12-23T23:59:00Z',
    'OPEN'
  )
ON CONFLICT DO NOTHING;

