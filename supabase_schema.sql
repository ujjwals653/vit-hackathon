-- Extension for PostGIS
CREATE EXTENSION IF NOT EXISTS postgis;

-- 1. profiles
-- extends Supabase's built-in auth.users.
CREATE TYPE user_role AS ENUM ('citizen', 'responder', 'admin');

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role user_role DEFAULT 'citizen' NOT NULL,
  display_name TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. zones
-- stores geographic polygons for each risk area.
CREATE TABLE IF NOT EXISTS public.zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  city TEXT,
  boundary geometry(Polygon, 4326) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. incidents
CREATE TABLE IF NOT EXISTS public.incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL, -- Disabled FK for hackathon
  zone_id UUID REFERENCES public.zones(id),
  type TEXT NOT NULL,
  description TEXT,
  location geometry(Point, 4326) NOT NULL,
  photo_url TEXT,
  status TEXT DEFAULT 'pending',
  offline_synced BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger to auto-assign zone_id on insert
CREATE OR REPLACE FUNCTION assign_zone() RETURNS trigger AS $$
BEGIN
  SELECT id INTO NEW.zone_id FROM zones
  WHERE ST_Within(NEW.location, boundary) LIMIT 1;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_zone BEFORE INSERT ON incidents
FOR EACH ROW EXECUTE FUNCTION assign_zone();

-- 4. risk_snapshots
-- append-only log of risk assessments
CREATE TYPE risk_level AS ENUM ('low', 'moderate', 'high', 'critical');

CREATE TABLE IF NOT EXISTS public.risk_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  zone_id UUID REFERENCES public.zones(id) NOT NULL,
  level risk_level NOT NULL,
  score FLOAT,
  trigger_reason TEXT,
  incident_count INT NOT NULL DEFAULT 0,
  computed_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. alerts
CREATE TABLE IF NOT EXISTS public.alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  zone_id UUID REFERENCES public.zones(id) NOT NULL,
  risk_snapshot_id UUID REFERENCES public.risk_snapshots(id),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  severity TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL
);

-- 6. alert_reads
CREATE TABLE IF NOT EXISTS public.alert_reads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_id UUID REFERENCES public.alerts(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  read_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(alert_id, user_id)
);

-- ==============================================================================
-- RLS (Row Level Security) Policies
-- ==============================================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.risk_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alert_reads ENABLE ROW LEVEL SECURITY;

-- Mandatory Hackathon Policies --
-- Anyone can read incidents and alerts
CREATE POLICY "public read" ON incidents FOR SELECT USING (true);
CREATE POLICY "public read" ON alerts FOR SELECT USING (true);

-- Allow anyone to insert incidents (for Hackathon anonymous reporting)
CREATE POLICY "public insert" ON incidents FOR INSERT WITH CHECK (true);

-- Users can only see their own alert_reads
CREATE POLICY "own reads" ON alert_reads FOR SELECT USING (auth.uid() = user_id);

-- We likely also need policies for profiles/zones to work out of the box
CREATE POLICY "public read" ON zones FOR SELECT USING (true);
CREATE POLICY "public read" ON profiles FOR SELECT USING (true);

-- 7. risk_predictions
-- Stores RiskScan AI predictions from the dashboard
CREATE TABLE IF NOT EXISTS public.risk_predictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inputs JSONB NOT NULL,
  result JSONB NOT NULL,
  is_demo BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.risk_predictions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read" ON risk_predictions FOR SELECT USING (true);
CREATE POLICY "public insert" ON risk_predictions FOR INSERT WITH CHECK (true);
