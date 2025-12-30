-- Add category column if it doesn't exist (Single Select)
DO $$
BEGIN
    -- If 'categories' array column exists (from failed/previous trials), drop it to avoid confusion
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'receipts' AND column_name = 'categories') THEN
        ALTER TABLE public.receipts DROP COLUMN categories;
    END IF;

    -- Add 'category' text column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'receipts' AND column_name = 'category') THEN
        ALTER TABLE public.receipts ADD COLUMN category text;
    END IF;
END $$;

-- Ensure RLS is enabled
ALTER TABLE public.receipts ENABLE ROW LEVEL SECURITY;

-- Re-apply policies
DROP POLICY IF EXISTS "Users can view their own receipts" ON public.receipts;
DROP POLICY IF EXISTS "Users can insert their own receipts" ON public.receipts;
DROP POLICY IF EXISTS "Users can update their own receipts" ON public.receipts;

CREATE POLICY "Users can view their own receipts"
  ON public.receipts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own receipts"
  ON public.receipts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own receipts"
  ON public.receipts FOR UPDATE
  USING (auth.uid() = user_id);
