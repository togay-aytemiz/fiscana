-- Migration: 003_merchants
-- Create merchants table for tracking stores/vendors

CREATE TABLE IF NOT EXISTS public.merchants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  normalized_name TEXT NOT NULL, -- Lowercase, trimmed for matching
  logo_url TEXT,
  address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Ensure unique normalized name per user
  CONSTRAINT unique_merchant_per_user 
    UNIQUE (user_id, normalized_name)
);

-- Apply updated_at trigger
CREATE TRIGGER merchants_updated_at
  BEFORE UPDATE ON public.merchants
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Create indexes
CREATE INDEX idx_merchants_user_id ON public.merchants(user_id);
CREATE INDEX idx_merchants_normalized_name ON public.merchants(normalized_name);

-- Enable RLS
ALTER TABLE public.merchants ENABLE ROW LEVEL SECURITY;

-- RLS Policies for merchants
-- Users can only view their own merchants
CREATE POLICY "Users can view own merchants"
  ON public.merchants
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own merchants
CREATE POLICY "Users can insert own merchants"
  ON public.merchants
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own merchants
CREATE POLICY "Users can update own merchants"
  ON public.merchants
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own merchants
CREATE POLICY "Users can delete own merchants"
  ON public.merchants
  FOR DELETE
  USING (auth.uid() = user_id);

-- Grant permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON public.merchants TO authenticated;
