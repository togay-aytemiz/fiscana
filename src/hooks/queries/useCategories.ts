import { categoriesRepository } from '@/repositories/categories';
import { CategoryInsert, CategoryUpdate } from '@/types/database';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export const categoryKeys = {
    all: ['categories'] as const,
};

export const useCategories = () => {
    return useQuery({
        queryKey: categoryKeys.all,
        queryFn: () => categoriesRepository.getAll(),
    });
};

export const useCreateCategory = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (category: CategoryInsert) => categoriesRepository.create(category),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: categoryKeys.all });
        },
    });
};

export const useUpdateCategory = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, updates }: { id: string; updates: CategoryUpdate }) =>
            categoriesRepository.update(id, updates),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: categoryKeys.all });
        },
    });
};

export const useDeleteCategory = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => categoriesRepository.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: categoryKeys.all });
        },
    });
};
