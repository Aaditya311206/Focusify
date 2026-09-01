-- SQL Script to set up database tables in Supabase for Focusify

-- 1. Create focus_config table
CREATE TABLE IF NOT EXISTS focus_config (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT now(),
  blocked_sites TEXT[] DEFAULT '{}'::TEXT[],
  is_focus_active BOOLEAN DEFAULT false,
  session_start_time BIGINT,
  session_end_time BIGINT,
  total_duration BIGINT
);

-- Enable Row Level Security (RLS) on focus_config
ALTER TABLE focus_config ENABLE ROW LEVEL SECURITY;

-- Create policy to allow anonymous read/write access (for development/simple setups)
-- Note: In a multi-user environment, you would filter by auth.uid()
CREATE POLICY "Allow public read access to config" 
  ON focus_config FOR SELECT 
  USING (true);

CREATE POLICY "Allow public write access to config" 
  ON focus_config FOR ALL 
  USING (true)
  WITH CHECK (true);


-- 2. Create focus_history table
CREATE TABLE IF NOT EXISTS focus_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  event_type TEXT NOT NULL,
  details TEXT
);

-- Enable RLS on focus_history
ALTER TABLE focus_history ENABLE ROW LEVEL SECURITY;

-- Create policies for public access to history
CREATE POLICY "Allow public read access to history" 
  ON focus_history FOR SELECT 
  USING (true);

CREATE POLICY "Allow public write access to history" 
  ON focus_history FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to history" 
  ON focus_history FOR DELETE 
  USING (true);

-- 3. Insert initial default configuration row
INSERT INTO focus_config (id, blocked_sites, is_focus_active, session_start_time, session_end_time, total_duration)
VALUES (1, ARRAY['facebook.com', 'youtube.com', 'instagram.com', 'twitter.com'], false, NULL, NULL, 0)
ON CONFLICT (id) DO NOTHING;
