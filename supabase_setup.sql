-- SafeGate Lite Showcase Setup SQL Script
-- Run this script in the Supabase SQL Editor to initialize the database tables, RLS policies, and seed data.

-- 1. DROP EXISTING TABLES AND TRIGGERS IF THEY EXIST
DROP TRIGGER IF EXISTS trigger_generate_ref_num ON public.reports;
DROP FUNCTION IF EXISTS public.set_report_reference_number();
DROP TABLE IF EXISTS public.reports;
DROP TABLE IF EXISTS public.users;

-- 2. CREATE DATABASE ENUMS
CREATE TYPE safety_report_type AS ENUM ('Emergency', 'Unsafe Act', 'Safety Violation', 'Safety Observation', 'Near Miss');
CREATE TYPE safety_report_status AS ENUM ('SUBMITTED', 'RECEIVED', 'IN_PROGRESS', 'RESOLVED');
CREATE TYPE safety_report_severity AS ENUM ('Low', 'Medium', 'High', 'Critical');

-- 3. CREATE USERS TABLE
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('responder', 'admin')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. CREATE REPORTS TABLE
CREATE TABLE public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_number TEXT UNIQUE NOT NULL,
  name TEXT,
  company TEXT NOT NULL,
  report_type safety_report_type NOT NULL,
  description TEXT NOT NULL,
  photo_url TEXT,
  status safety_report_status NOT NULL DEFAULT 'SUBMITTED',
  severity safety_report_severity NOT NULL DEFAULT 'Medium',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. FUNCTION & TRIGGER FOR REFERENCE NUMBER GENERATION
-- Format: SG-YYYYMMDD-XXXX where XXXX is 4 random alphanumeric characters
CREATE OR REPLACE FUNCTION public.set_report_reference_number()
RETURNS TRIGGER AS $$
DECLARE
  today_str TEXT;
  rand_str TEXT;
  is_unique BOOLEAN := FALSE;
BEGIN
  -- Only generate if reference_number is not provided by the client
  IF NEW.reference_number IS NULL OR NEW.reference_number = '' THEN
    today_str := to_char(CURRENT_DATE, 'YYYYMMDD');
    
    WHILE NOT is_unique LOOP
      -- Generates 4 random uppercase alphanumeric characters (excluding confusing characters like O, 0, I, 1)
      SELECT array_to_string(array(
        SELECT substring('ABCDEFGHJKLMNPQRSTUVWXYZ23456789' FROM floor(random() * 32 + 1)::int FOR 1)
        FROM generate_series(1, 4)
      ), '') INTO rand_str;
      
      NEW.reference_number := 'SG-' || today_str || '-' || rand_str;
      
      SELECT NOT EXISTS (
        SELECT 1 FROM public.reports WHERE reference_number = NEW.reference_number
      ) INTO is_unique;
    END LOOP;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_generate_ref_num
BEFORE INSERT ON public.reports
FOR EACH ROW
EXECUTE FUNCTION public.set_report_reference_number();

-- 6. ENABLE ROW LEVEL SECURITY (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- 7. USERS RLS POLICIES
CREATE POLICY "Allow authenticated users to read profiles"
  ON public.users
  FOR SELECT
  TO authenticated
  USING (true);

-- 8. REPORTS RLS POLICIES
CREATE POLICY "Allow public inserts on reports"
  ON public.reports
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to read reports"
  ON public.reports
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to update reports"
  ON public.reports
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- 9. SEED MOCK DATA (25 REPORTS)
-- We insert them with manually calculated or standard auto-generated reference numbers
-- Triggers will generate reference numbers automatically, but we want varied creation times.
-- To give the demo a realistic feel, we insert reports across the last 5 days.

INSERT INTO public.reports (name, company, report_type, description, status, severity, created_at, updated_at) VALUES
('Alex Rivera', 'Apex Logistics', 'Emergency', 'Spill of hydraulic fluid detected in Loading Dock 3. Slipping hazard and environmental contamination risk.', 'IN_PROGRESS', 'Critical', now() - interval '2 hours', now() - interval '1 hour'),
('Marcus Vance', 'Summit Refining', 'Safety Violation', 'Subcontractor crew operating scaffold platform without wearing proper fall protection harnesses in Sector C.', 'SUBMITTED', 'High', now() - interval '3 hours', now() - interval '3 hours'),
(NULL, 'SafeCorp Industries', 'Safety Observation', 'Exposed electrical wiring discovered near water fountain outside Breakroom B. The safety cover plate is missing.', 'RECEIVED', 'High', now() - interval '5 hours', now() - interval '4 hours'),
('Sarah Chen', 'Horizon Construction', 'Unsafe Act', 'Forklift operator carrying overload and driving with obstructed view in main warehouse passageway.', 'RESOLVED', 'Medium', now() - interval '1 day', now() - interval '18 hours'),
('John Doe', 'Horizon Construction', 'Near Miss', 'Lifting cable on Crane 2 slipped slightly during steel beam alignment. Beam swung, but no injuries or damage occurred.', 'RESOLVED', 'High', now() - interval '1 day', now() - interval '12 hours'),
(NULL, 'Apex Logistics', 'Safety Observation', 'Fire extinguisher in West Corridor has expired inspection tags (last inspected 6 months ago).', 'RESOLVED', 'Low', now() - interval '2 days', now() - interval '1 day'),
('Elena Rostova', 'Summit Refining', 'Safety Violation', 'Hot work (welding) initiated in Zone 4 without an active, approved hot work permit on site.', 'IN_PROGRESS', 'Critical', now() - interval '2 days', now() - interval '2 days'),
('David Vance', 'Prime Pipelines', 'Unsafe Act', 'Crew member standing on the top cap of a 10-foot A-frame step ladder while adjusting pipe hangers.', 'RECEIVED', 'Medium', now() - interval '2 days', now() - interval '2 days'),
(NULL, 'SafeCorp Industries', 'Safety Observation', 'Emergency exit sign in Building A, basement level is unlit and appears to have a dead bulb.', 'SUBMITTED', 'Low', now() - interval '3 days', now() - interval '3 days'),
('Michael Chang', 'Horizon Construction', 'Near Miss', 'Small concrete block fell from Level 4 scaffolding and landed 2 feet away from passing surveyor. No hard hat worn by surveyor.', 'RECEIVED', 'High', now() - interval '3 days', now() - interval '2 days'),
('Lisa G.', 'Apex Logistics', 'Unsafe Act', 'Pallets stacked dangerously high (over 15 feet) in Aisle 4, showing signs of lean and instability.', 'IN_PROGRESS', 'Medium', now() - interval '3 days', now() - interval '2 days'),
('Gregory Peck', 'Prime Pipelines', 'Safety Observation', 'Tripping hazard from loose iron plate on pedestrian walkway over Trench 1B. Needs immediate fastening.', 'SUBMITTED', 'Medium', now() - interval '4 days', now() - interval '4 days'),
(NULL, 'Summit Refining', 'Emergency', 'Gas detector alarm sounded in Pump Room 2. Tank levels normal, suspect sensor malfunction or minor trace gas release.', 'RESOLVED', 'Critical', now() - interval '4 days', now() - interval '4 days'),
('Alice Green', 'SafeCorp Industries', 'Unsafe Act', 'Employee using a metal screwdriver to clear a jam in a live paper-shredding machine.', 'RESOLVED', 'Medium', now() - interval '4 days', now() - interval '3 days'),
('Tom Hardy', 'Apex Logistics', 'Safety Violation', 'Hazardous material drums (Class 3 Flammable) stored directly under direct sunlight next to the heating vents.', 'IN_PROGRESS', 'High', now() - interval '4 days', now() - interval '4 days'),
(NULL, 'Prime Pipelines', 'Near Miss', 'Backhoe operator hit an unmarked redundant PVC pipe while excavating Zone A. No gas or water lines affected.', 'RESOLVED', 'Low', now() - interval '5 days', now() - interval '4 days'),
('Raymond Holt', 'Horizon Construction', 'Safety Observation', 'Poor lighting on temporary external stairs of the site office makes navigation hazardous at dusk.', 'RESOLVED', 'Low', now() - interval '5 days', now() - interval '5 days'),
('Jake Peralta', 'Apex Logistics', 'Safety Observation', 'Safety goggles in Station 1 are heavily scratched and fogged, preventing clear vision during grinding operations.', 'RESOLVED', 'Low', now() - interval '5 days', now() - interval '5 days'),
('Rosa Diaz', 'Summit Refining', 'Safety Violation', 'Contractor was spotted bypassing the LOTO (Lockout/Tagout) process while replacing a belt on Pump 12.', 'IN_PROGRESS', 'High', now() - interval '5 days', now() - interval '5 days'),
(NULL, 'SafeCorp Industries', 'Near Miss', 'A loose bracket holding overhead lighting in Assembly Line 2 snapped. Light hung by secondary safety wire.', 'RESOLVED', 'Medium', now() - interval '5 days', now() - interval '4 days');

-- Note: Storage policy creation requires inserting into the storage schema.
-- The user will create the storage bucket 'safegate-photos' in the Supabase Dashboard,
-- but the following SQL can be executed if they wish to set up Storage RLS via SQL Editor:
/*
-- Make sure the bucket 'safegate-photos' exists
insert into storage.buckets (id, name, public) 
values ('safegate-photos', 'safegate-photos', true)
on conflict (id) do nothing;

-- Create Storage Policies
create policy "Allow anyone to upload photos"
  on storage.objects for insert
  with check (bucket_id = 'safegate-photos');

create policy "Allow authenticated users to read photos"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'safegate-photos');
*/
