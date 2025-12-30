-- Migration: 005_receipt_items
-- Create receipt_items table for individual line items

CREATE TABLE IF NOT EXISTS public.receipt_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_id UUID NOT NULL REFERENCES public.receipts(id) ON DELETE CASCADE,
  
  -- Item details
  name TEXT NOT NULL,
  description TEXT,
  quantity NUMERIC(10, 3) DEFAULT 1,
  unit TEXT, -- e.g., 'kg', 'pcs', 'l'
  unit_price NUMERIC(12, 2),
  line_total NUMERIC(12, 2),
  
  -- Optional categorization at item level
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  
  -- Position in receipt (for ordering)
  position INTEGER,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Apply updated_at trigger
CREATE TRIGGER receipt_items_updated_at
  BEFORE UPDATE ON public.receipt_items
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Create indexes
CREATE INDEX idx_receipt_items_receipt_id ON public.receipt_items(receipt_id);

-- Enable RLS
ALTER TABLE public.receipt_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies for receipt_items
-- Users can view items of their own receipts
CREATE POLICY "Users can view own receipt items"
  ON public.receipt_items
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.receipts
      WHERE receipts.id = receipt_items.receipt_id
      AND receipts.user_id = auth.uid()
    )
  );

-- Users can insert items to their own receipts
CREATE POLICY "Users can insert own receipt items"
  ON public.receipt_items
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.receipts
      WHERE receipts.id = receipt_items.receipt_id
      AND receipts.user_id = auth.uid()
    )
  );

-- Users can update items of their own receipts
CREATE POLICY "Users can update own receipt items"
  ON public.receipt_items
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.receipts
      WHERE receipts.id = receipt_items.receipt_id
      AND receipts.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.receipts
      WHERE receipts.id = receipt_items.receipt_id
      AND receipts.user_id = auth.uid()
    )
  );

-- Users can delete items of their own receipts
CREATE POLICY "Users can delete own receipt items"
  ON public.receipt_items
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.receipts
      WHERE receipts.id = receipt_items.receipt_id
      AND receipts.user_id = auth.uid()
    )
  );

-- Grant permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON public.receipt_items TO authenticated;
