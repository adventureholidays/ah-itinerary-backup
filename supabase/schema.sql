-- ============================================================
-- Adventure Holidays — Supabase Schema
-- Run this in the Supabase Dashboard → SQL Editor
-- ============================================================

CREATE TABLE itineraries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  itinerary_code text UNIQUE NOT NULL,
  consultant_name text,
  consultant_number text,
  quotation_date timestamptz,
  destination text,
  duration text,
  travel_date timestamptz,
  transport_details text,
  client_name text,
  client_number text,
  group_size integer,
  custom_headings jsonb DEFAULT '[]',
  pricing_slots jsonb DEFAULT '[]',
  show_day0 boolean DEFAULT false,
  day_plans jsonb DEFAULT '[]',
  notes jsonb DEFAULT '[]',
  inclusions jsonb DEFAULT '[]',
  exclusions jsonb DEFAULT '[]',
  terms_conditions text,
  cancellation_policy text,
  bank_details jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE keywords (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  keyword text UNIQUE NOT NULL,
  title jsonb DEFAULT '[]',
  day_title text,
  activities jsonb DEFAULT '[]',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE consultants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE counters (
  key text PRIMARY KEY,
  count integer DEFAULT 0,
  updated_at timestamptz DEFAULT now()
);

-- ── Row Level Security (open — no auth in this app) ─────────

ALTER TABLE itineraries ENABLE ROW LEVEL SECURITY;
ALTER TABLE keywords ENABLE ROW LEVEL SECURITY;
ALTER TABLE consultants ENABLE ROW LEVEL SECURITY;
ALTER TABLE counters ENABLE ROW LEVEL SECURITY;

CREATE POLICY "allow all" ON itineraries FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow all" ON keywords FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow all" ON consultants FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow all" ON counters FOR ALL USING (true) WITH CHECK (true);

-- ── RPC: atomic counter increment ───────────────────────────

CREATE OR REPLACE FUNCTION increment_counter(counter_key text)
RETURNS integer
LANGUAGE plpgsql
AS $$
DECLARE new_count integer;
BEGIN
  INSERT INTO counters (key, count)
  VALUES (counter_key, 1)
  ON CONFLICT (key)
  DO UPDATE SET count = counters.count + 1, updated_at = now()
  RETURNING count INTO new_count;
  RETURN new_count;
END;
$$;
