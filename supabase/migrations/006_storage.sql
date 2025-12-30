-- Migration: 006_storage
-- Create storage bucket and policies for receipt images

-- Create receipts bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('receipts', 'receipts', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for receipts bucket

-- Users can upload their own receipt images
CREATE POLICY "Users can upload receipts"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'receipts' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Users can view their own receipt images
CREATE POLICY "Users can view own receipts"
  ON storage.objects
  FOR SELECT
  USING (
    bucket_id = 'receipts' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Users can update their own receipt images
CREATE POLICY "Users can update own receipts"
  ON storage.objects
  FOR UPDATE
  USING (
    bucket_id = 'receipts' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  )
  WITH CHECK (
    bucket_id = 'receipts' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Users can delete their own receipt images
CREATE POLICY "Users can delete own receipts"
  ON storage.objects
  FOR DELETE
  USING (
    bucket_id = 'receipts' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );
