-- Ensure all columns exist in receipts table
DO $$
BEGIN
    -- image_url
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'receipts' AND column_name = 'image_url') THEN
        ALTER TABLE public.receipts ADD COLUMN image_url text;
    END IF;

    -- status
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'receipts' AND column_name = 'status') THEN
        ALTER TABLE public.receipts ADD COLUMN status text DEFAULT 'processing';
    END IF;

    -- merchant_name
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'receipts' AND column_name = 'merchant_name') THEN
        ALTER TABLE public.receipts ADD COLUMN merchant_name text;
    END IF;

    -- total_amount
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'receipts' AND column_name = 'total_amount') THEN
        ALTER TABLE public.receipts ADD COLUMN total_amount numeric;
    END IF;
    
    -- receipt_date
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'receipts' AND column_name = 'receipt_date') THEN
        ALTER TABLE public.receipts ADD COLUMN receipt_date date;
    END IF;

    -- category (Already handled but good to double check)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'receipts' AND column_name = 'category') THEN
        ALTER TABLE public.receipts ADD COLUMN category text;
    END IF;
END $$;

-- Reload Supabase Schema Cache
NOTIFY pgrst, 'reload schema';
