import { supabase } from '@/lib/supabase';
import { Merchant, MerchantInsert, MerchantUpdate } from '@/types/database';

/**
 * Normalize merchant name for matching
 */
const normalizeName = (name: string): string => {
    return name.toLowerCase().trim().replace(/\s+/g, ' ');
};

/**
 * Repository for merchant data operations
 */
export const merchantsRepository = {
    /**
     * Get all merchants for the current user
     */
    async getAll(): Promise<Merchant[]> {
        const { data, error } = await supabase
            .from('merchants')
            .select('*')
            .order('name', { ascending: true });

        if (error) throw error;
        return (data ?? []) as unknown as Merchant[];
    },

    /**
     * Search merchants by name
     */
    async search(query: string): Promise<Merchant[]> {
        const normalizedQuery = normalizeName(query);

        const { data, error } = await supabase
            .from('merchants')
            .select('*')
            .ilike('normalized_name', `%${normalizedQuery}%`)
            .order('name', { ascending: true })
            .limit(10);

        if (error) throw error;
        return (data ?? []) as unknown as Merchant[];
    },

    /**
     * Find or create a merchant by name
     */
    async findOrCreate(name: string): Promise<Merchant> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        const normalizedName = normalizeName(name);

        // First, try to find existing merchant
        const { data: existing, error: findError } = await supabase
            .from('merchants')
            .select('*')
            .eq('normalized_name', normalizedName)
            .single();

        if (existing) return existing as unknown as Merchant;

        // If not found, create new merchant
        if (findError && findError.code !== 'PGRST116') throw findError;

        const { data: newMerchant, error: createError } = await supabase
            .from('merchants')
            .insert({
                name,
                normalized_name: normalizedName,
                user_id: user.id,
            } as never)
            .select()
            .single();

        if (createError) throw createError;
        return newMerchant as unknown as Merchant;
    },

    /**
     * Get a single merchant by ID
     */
    async getById(id: string): Promise<Merchant | null> {
        const { data, error } = await supabase
            .from('merchants')
            .select('*')
            .eq('id', id)
            .single();

        if (error) {
            if (error.code === 'PGRST116') return null;
            throw error;
        }
        return data as unknown as Merchant;
    },

    /**
     * Create a new merchant
     */
    async create(merchant: MerchantInsert): Promise<Merchant> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        const { data, error } = await supabase
            .from('merchants')
            .insert({
                ...merchant,
                user_id: user.id,
                normalized_name: merchant.normalized_name || normalizeName(merchant.name),
            } as never)
            .select()
            .single();

        if (error) throw error;
        return data as unknown as Merchant;
    },

    /**
     * Update a merchant
     */
    async update(id: string, updates: MerchantUpdate): Promise<Merchant> {
        const updateData = { ...updates };
        if (updates.name && !updates.normalized_name) {
            updateData.normalized_name = normalizeName(updates.name);
        }

        const { data, error } = await supabase
            .from('merchants')
            .update(updateData as never)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data as unknown as Merchant;
    },

    /**
     * Delete a merchant
     */
    async delete(id: string): Promise<void> {
        const { error } = await supabase
            .from('merchants')
            .delete()
            .eq('id', id);

        if (error) throw error;
    },
};

export default merchantsRepository;
