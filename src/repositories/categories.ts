import { supabase } from '@/lib/supabase';
import { Category, CategoryInsert, CategoryUpdate } from '@/types/database';

export const categoriesRepository = {
    /**
     * Get all categories for the current user
     */
    async getAll(): Promise<Category[]> {
        const { data, error } = await supabase
            .from('categories')
            .select('*')
            .order('name');

        if (error) throw error;
        return data || [];
    },

    /**
     * Create a new category
     */
    async create(category: CategoryInsert): Promise<Category> {
        const { data, error } = await supabase
            .from('categories')
            .insert({
                ...category,
                user_id: (await supabase.auth.getUser()).data.user?.id
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    /**
     * Update an existing category
     */
    async update(id: string, updates: CategoryUpdate): Promise<Category> {
        const { data, error } = await supabase
            .from('categories')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    /**
     * Delete a category
     */
    async delete(id: string): Promise<void> {
        const { error } = await supabase
            .from('categories')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }
};
