-- Migration: 004_receipts
-- Create receipts table for storing receipt records

-- Create receipt status enum type
CREATE TYPE public.receipt_status AS ENUM (
  'uploaded',    -- Image uploaded, awaiting processing
  'processing',  -- Currently being processed by AI
  'processed',   -- Successfully processed
  'failed'       -- Processing failed
);

CREATE TABLE IF NOT EXISTS public.receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  merchant_id UUID REFERENCES public.merchants(id) ON DELETE SET NULL,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  
  -- Financial data
  currency TEXT NOT NULL DEFAULT 'TRY',
  total_amount NUMERIC(12, 2),
  tax_amount NUMERIC(12, 2),
  subtotal_amount NUMERIC(12, 2),
  
  -- Receipt metadata
  receipt_date DATE,
  receipt_number TEXT,
  
  -- Storage
  image_path TEXT NOT NULL, -- Path in Supabase Storage
  thumbnail_path TEXT,
  
  -- Processing status
  status public.receipt_status NOT NULL DEFAULT 'uploaded',
  raw_text TEXT, -- OCR extracted text
  processing_error TEXT, -- Error message if failed
  processed_at TIMESTAMPTZ,
  
  -- Notes
  notes TEXT,
  tags TEXT[], -- Array of tags
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Apply updated_at trigger
CREATE TRIGGER receipts_updated_at
  BEFORE UPDATE ON public.receipts
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Create indexes for common query patterns
CREATE INDEX idx_receipts_user_id ON public.receipts(user_id);
CREATE INDEX idx_receipts_user_created ON public.receipts(user_id, created_at DESC);
CREATE INDEX idx_receipts_user_date ON public.receipts(user_id, receipt_date DESC);
CREATE INDEX idx_receipts_merchant_id ON public.receipts(merchant_id);
CREATE INDEX idx_receipts_category_id ON public.receipts(category_id);
CREATE INDEX idx_receipts_status ON public.receipts(status);

-- Enable RLS
ALTER TABLE public.receipts ENABLE ROW LEVEL SECURITY;

-- RLS Policies for receipts
-- Users can only view their own receipts
CREATE POLICY "Users can view own receipts"
  ON public.receipts
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own receipts
CREATE POLICY "Users can insert own receipts"
  ON public.receipts
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own receipts
CREATE POLICY "Users can update own receipts"
  ON public.receipts
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own receipts
CREATE POLICY "Users can delete own receipts"
  ON public.receipts
  FOR DELETE
  USING (auth.uid() = user_id);

-- Grant permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON public.receipts TO authenticated;
