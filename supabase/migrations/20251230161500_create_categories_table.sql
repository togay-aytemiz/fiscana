-- Create categories table (IF NOT EXISTS to be safe)
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id), -- Nullable for system templates
    name TEXT NOT NULL,
    icon TEXT NOT NULL,
    color TEXT NOT NULL,
    is_system BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Users can see their own categories AND system templates (if we want them to default list)
-- BUT user requirement: users can edit/delete categories. So we should Copy-on-Write or just give them a fresh set.
-- Strategy: Give them a fresh set. Hide system templates from "My Categories" list if they are just for seeding.

DROP POLICY IF EXISTS "Users can view their own categories" ON public.categories;
CREATE POLICY "Users can view their own categories" 
ON public.categories FOR SELECT 
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own categories" ON public.categories;
CREATE POLICY "Users can insert their own categories" 
ON public.categories FOR INSERT 
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own categories" ON public.categories;
CREATE POLICY "Users can update their own categories" 
ON public.categories FOR UPDATE 
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own categories" ON public.categories;
CREATE POLICY "Users can delete their own categories" 
ON public.categories FOR DELETE 
USING (auth.uid() = user_id);

-- Function to insert default categories for new users
CREATE OR REPLACE FUNCTION public.handle_new_user_categories()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Insert default user categories (fresh IDs)
    INSERT INTO public.categories (user_id, name, icon, color, is_system)
    VALUES
        (NEW.id, 'Gıda & Market', 'cart-outline', '#FF9F1C', false),
        (NEW.id, 'Kafe & Restoran', 'restaurant-outline', '#E71D36', false),
        (NEW.id, 'Ulaşım', 'car-outline', '#2EC4B6', false),
        (NEW.id, 'Eğlence', 'film-outline', '#A020F0', false),
        (NEW.id, 'Sağlık', 'heart-outline', '#D90429', false),
        (NEW.id, 'Faturalar', 'receipt-outline', '#FFB703', false),
        (NEW.id, 'Giyim', 'shirt-outline', '#3A86FF', false),
        (NEW.id, 'Teknoloji', 'laptop-outline', '#808080', false),
        (NEW.id, 'Ev & Yaşam', 'home-outline', '#8D99AE', false),
        (NEW.id, 'Diğer', 'apps-outline', '#2B2D42', false);
    RETURN NEW;
END;
$$;

-- Trigger logic is robust
DROP TRIGGER IF EXISTS on_auth_user_created_categories ON auth.users;
CREATE TRIGGER on_auth_user_created_categories
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user_categories();

-- Backfill logic: Only for users who have NO categories
-- This prevents duplicates if run multiple times
DO $$
DECLARE
    u RECORD;
BEGIN
    FOR u IN SELECT id FROM auth.users WHERE NOT EXISTS (SELECT 1 FROM public.categories WHERE user_id = auth.users.id) LOOP
        INSERT INTO public.categories (user_id, name, icon, color, is_system)
        VALUES
            (u.id, 'Gıda & Market', 'cart-outline', '#FF9F1C', false),
            (u.id, 'Kafe & Restoran', 'restaurant-outline', '#E71D36', false),
            (u.id, 'Ulaşım', 'car-outline', '#2EC4B6', false),
            (u.id, 'Eğlence', 'film-outline', '#A020F0', false),
            (u.id, 'Sağlık', 'heart-outline', '#D90429', false),
            (u.id, 'Faturalar', 'receipt-outline', '#FFB703', false),
            (u.id, 'Giyim', 'shirt-outline', '#3A86FF', false),
            (u.id, 'Teknoloji', 'laptop-outline', '#808080', false),
            (u.id, 'Ev & Yaşam', 'home-outline', '#8D99AE', false),
            (u.id, 'Diğer', 'apps-outline', '#2B2D42', false);
    END LOOP;
END $$;

-- Add category_id to receipts if not exists
ALTER TABLE public.receipts ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES public.categories(id);

NOTIFY pgrst, 'reload schema';
