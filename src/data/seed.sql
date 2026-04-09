-- ==========================================
-- Ngups! Database Schema for Supabase
-- PostgreSQL + PostGIS
-- ==========================================

-- Enable PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;

-- ==========================================
-- Coffee Shops Table
-- ==========================================
CREATE TABLE IF NOT EXISTS coffee_shops (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  coordinates GEOGRAPHY(POINT, 4326) NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  address TEXT NOT NULL,
  description TEXT,
  modes TEXT[] DEFAULT '{}',  -- 'nugas', 'nongkrong', 'meeting'
  price_range TEXT DEFAULT '$',
  hours TEXT DEFAULT '08:00 - 22:00',
  phone TEXT,
  features TEXT[] DEFAULT '{}',
  tags TEXT[] DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Spatial index for fast radius queries
CREATE INDEX IF NOT EXISTS idx_coffee_shops_coordinates 
  ON coffee_shops USING GIST (coordinates);

-- ==========================================
-- Crowd Status Table (Real-time)
-- ==========================================
CREATE TABLE IF NOT EXISTS crowd_status (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  shop_id UUID REFERENCES coffee_shops(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('green', 'yellow', 'red')),
  updated_by TEXT, -- merchant user
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(shop_id)
);

-- ==========================================
-- Signature Menus Table
-- ==========================================
CREATE TABLE IF NOT EXISTS signature_menus (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  shop_id UUID REFERENCES coffee_shops(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price INTEGER NOT NULL, -- in IDR
  description TEXT,
  badge TEXT CHECK (badge IN ('Best Seller', 'Signature', NULL)),
  image_url TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- Promos Table
-- ==========================================
CREATE TABLE IF NOT EXISTS promos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  shop_id UUID REFERENCES coffee_shops(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  discount TEXT,
  valid_from TIME NOT NULL,
  valid_to TIME NOT NULL,
  is_active BOOLEAN DEFAULT true,
  radius_km DOUBLE PRECISION DEFAULT 3.0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at DATE
);

-- ==========================================
-- Reviews Table
-- ==========================================
CREATE TABLE IF NOT EXISTS reviews (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  shop_id UUID REFERENCES coffee_shops(id) ON DELETE CASCADE,
  user_id UUID,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- Example: Find shops within 2km radius
-- ==========================================
-- SELECT id, name, 
--   ST_Distance(coordinates, ST_SetSRID(ST_MakePoint(109.3425, -0.0226), 4326)::geography) AS distance_meters
-- FROM coffee_shops
-- WHERE ST_DWithin(
--   coordinates,
--   ST_SetSRID(ST_MakePoint(109.3425, -0.0226), 4326)::geography,
--   2000  -- 2km in meters
-- )
-- ORDER BY distance_meters;

-- ==========================================
-- Enable Row Level Security
-- ==========================================
ALTER TABLE coffee_shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE crowd_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE signature_menus ENABLE ROW LEVEL SECURITY;
ALTER TABLE promos ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Public read coffee_shops" ON coffee_shops FOR SELECT USING (true);
CREATE POLICY "Public read crowd_status" ON crowd_status FOR SELECT USING (true);
CREATE POLICY "Public read signature_menus" ON signature_menus FOR SELECT USING (true);
CREATE POLICY "Public read promos" ON promos FOR SELECT USING (true);
CREATE POLICY "Public read reviews" ON reviews FOR SELECT USING (true);

-- ==========================================
-- Enable Realtime for crowd_status and promos
-- ==========================================
ALTER PUBLICATION supabase_realtime ADD TABLE crowd_status;
ALTER PUBLICATION supabase_realtime ADD TABLE promos;
