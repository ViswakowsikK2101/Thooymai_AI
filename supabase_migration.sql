-- Thooymai AI - Supabase Database Migration
-- Run this in Supabase SQL Editor (Dashboard > SQL Editor > New Query)

-- ============================================
-- 1. Create the scans table
-- ============================================
CREATE TABLE IF NOT EXISTS public.scans (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  image_url TEXT,
  waste_class TEXT NOT NULL,
  confidence FLOAT DEFAULT 0,
  edge_cases JSONB DEFAULT '[]'::jsonb,
  explanation TEXT DEFAULT '',
  recycling_methods TEXT DEFAULT '',
  environmental_impact TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 2. Create indexes for performance
-- ============================================
CREATE INDEX IF NOT EXISTS idx_scans_user_id ON public.scans(user_id);
CREATE INDEX IF NOT EXISTS idx_scans_created_at ON public.scans(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_scans_waste_class ON public.scans(waste_class);

-- ============================================
-- 3. Enable Row Level Security (RLS)
-- ============================================
ALTER TABLE public.scans ENABLE ROW LEVEL SECURITY;

-- Users can only view their own scans
CREATE POLICY "Users can view own scans"
  ON public.scans
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can only insert their own scans
CREATE POLICY "Users can insert own scans"
  ON public.scans
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can only delete their own scans
CREATE POLICY "Users can delete own scans"
  ON public.scans
  FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================
-- 4. Create storage bucket for scan images (optional)
-- ============================================
-- Note: Run this separately if you want image upload support
-- INSERT INTO storage.buckets (id, name, public)
-- VALUES ('scan-images', 'scan-images', true);

-- ============================================
-- Done! Your database is ready.
-- ============================================
