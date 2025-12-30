import { supabase } from '@/lib/supabase';
import { Receipt, ReceiptInsert, ReceiptUpdate } from '@/types/database';

export interface ReceiptFilters {
    startDate?: string;
    endDate?: string;
    categoryId?: string;
    merchantId?: string;
    status?: string;
    limit?: number;
    offset?: number;
}

/**
 * Repository for receipt data operations
 */
export const receiptsRepository = {
    /**
     * Get all receipts for the current user
     */
    async getAll(filters: ReceiptFilters = {}): Promise<Receipt[]> {
        let query = supabase
            .from('receipts')
            .select(`
        *,
        merchant:merchants(*),
        category:categories(*)
      `)
            .order('created_at', { ascending: false });

        // Apply filters
        if (filters.startDate) {
            query = query.gte('receipt_date', filters.startDate);
        }
        if (filters.endDate) {
            query = query.lte('receipt_date', filters.endDate);
        }
        if (filters.categoryId) {
            query = query.eq('category_id', filters.categoryId);
        }
        if (filters.merchantId) {
            query = query.eq('merchant_id', filters.merchantId);
        }
        if (filters.status) {
            query = query.eq('status', filters.status);
        }
        if (filters.limit) {
            query = query.limit(filters.limit);
        }
        if (filters.offset) {
            query = query.range(filters.offset, filters.offset + (filters.limit || 10) - 1);
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data ?? []) as unknown as Receipt[];
    },

    /**
     * Get a single receipt by ID
     */
    async getById(id: string): Promise<Receipt | null> {
        const { data, error } = await supabase
            .from('receipts')
            .select(`
        *,
        merchant:merchants(*),
        category:categories(*),
        items:receipt_items(*)
      `)
            .eq('id', id)
            .single();

        if (error) {
            if (error.code === 'PGRST116') return null; // Not found
            throw error;
        }
        return data as unknown as Receipt;
    },

    /**
     * Create a new receipt
     */
    async create(receipt: ReceiptInsert): Promise<Receipt> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        const { data, error } = await supabase
            .from('receipts')
            .insert({ ...receipt, user_id: user.id } as never)
            .select()
            .single();

        if (error) throw error;
        return data as unknown as Receipt;
    },

    /**
     * Update a receipt
     */
    async update(id: string, updates: ReceiptUpdate): Promise<Receipt> {
        const { data, error } = await supabase
            .from('receipts')
            .update(updates as never)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data as unknown as Receipt;
    },

    /**
     * Delete a receipt
     */
    async delete(id: string): Promise<void> {
        const { error } = await supabase
            .from('receipts')
            .delete()
            .eq('id', id);

        if (error) throw error;
    },

    /**
     * Upload receipt image to storage
     */
    async uploadImage(file: Blob, fileName: string): Promise<string> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        const filePath = `${user.id}/${fileName}`;

        const { error } = await supabase.storage
            .from('receipts')
            .upload(filePath, file, {
                contentType: 'image/jpeg',
                upsert: false,
            });

        if (error) throw error;
        return filePath;
    },

    /**
     * Get public URL for a receipt image
     */
    getImageUrl(imagePath: string): string {
        const { data } = supabase.storage
            .from('receipts')
            .getPublicUrl(imagePath);

        return data.publicUrl;
    },

    /**
     * Get signed URL for a private receipt image
     */
    async getSignedImageUrl(imagePath: string, expiresIn = 3600): Promise<string> {
        const { data, error } = await supabase.storage
            .from('receipts')
            .createSignedUrl(imagePath, expiresIn);

        if (error) throw error;
        return data.signedUrl;
    },

    /**
     * Trigger AI processing for a receipt
     */
    async processReceipt(receiptId: string): Promise<void> {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) throw new Error('Not authenticated');

        const response = await supabase.functions.invoke('process-receipt', {
            body: { receipt_id: receiptId },
        });

        if (response.error) throw response.error;
    },
};

export default receiptsRepository;
