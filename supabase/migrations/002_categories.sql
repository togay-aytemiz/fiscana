-- Migration: 002_categories
-- Create categories table for expense categorization
-- Supports both system-level and user-defined categories

-- Create categories table
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  icon TEXT, -- Icon name for display
  color TEXT, -- Hex color for display
  is_system BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Ensure unique category names per user (or system)
  CONSTRAINT unique_category_name_per_user 
    UNIQUE NULLS NOT DISTINCT (user_id, name)
);

-- Apply updated_at trigger
CREATE TRIGGER categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Create index on user_id for faster queries
CREATE INDEX idx_categories_user_id ON public.categories(user_id);

-- Enable RLS
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

-- RLS Policies for categories
-- Users can view system categories and their own categories
CREATE POLICY "Users can view system and own categories"
  ON public.categories
  FOR SELECT
  USING (is_system = true OR auth.uid() = user_id);

-- Users can insert their own categories (not system ones)
CREATE POLICY "Users can insert own categories"
  ON public.categories
  FOR INSERT
  WITH CHECK (auth.uid() = user_id AND is_system = false);

-- Users can update their own categories (not system ones)
CREATE POLICY "Users can update own categories"
  ON public.categories
  FOR UPDATE
  USING (auth.uid() = user_id AND is_system = false)
  WITH CHECK (auth.uid() = user_id AND is_system = false);

-- Users can delete their own categories (not system ones)
CREATE POLICY "Users can delete own categories"
  ON public.categories
  FOR DELETE
  USING (auth.uid() = user_id AND is_system = false);

-- Grant permissions
GRANT SELECT ON public.categories TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.categories TO authenticated;
