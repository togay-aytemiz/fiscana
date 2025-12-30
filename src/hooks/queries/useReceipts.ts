import { ReceiptFilters, receiptsRepository } from '@/repositories/receipts';
import { ReceiptInsert, ReceiptUpdate } from '@/types/database';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

// Query keys
export const receiptKeys = {
    all: ['receipts'] as const,
    lists: () => [...receiptKeys.all, 'list'] as const,
    list: (filters: ReceiptFilters) => [...receiptKeys.lists(), filters] as const,
    details: () => [...receiptKeys.all, 'detail'] as const,
    detail: (id: string) => [...receiptKeys.details(), id] as const,
};

/**
 * Hook to fetch all receipts with optional filters
 */
export const useReceipts = (filters: ReceiptFilters = {}) => {
    return useQuery({
        queryKey: receiptKeys.list(filters),
        queryFn: () => receiptsRepository.getAll(filters),
    });
};

/**
 * Hook to fetch a single receipt by ID
 */
export const useReceipt = (id: string) => {
    return useQuery({
        queryKey: receiptKeys.detail(id),
        queryFn: () => receiptsRepository.getById(id),
        enabled: !!id,
    });
};

/**
 * Hook to create a new receipt
 */
export const useCreateReceipt = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (receipt: ReceiptInsert) => receiptsRepository.create(receipt),
        onSuccess: () => {
            // Invalidate all receipt lists to refetch
            queryClient.invalidateQueries({ queryKey: receiptKeys.lists() });
        },
    });
};

/**
 * Hook to update a receipt
 */
export const useUpdateReceipt = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, updates }: { id: string; updates: ReceiptUpdate }) =>
            receiptsRepository.update(id, updates),
        onSuccess: (data) => {
            // Update the cache for this specific receipt
            queryClient.setQueryData(receiptKeys.detail(data.id), data);
            // Invalidate list queries
            queryClient.invalidateQueries({ queryKey: receiptKeys.lists() });
        },
    });
};

/**
 * Hook to delete a receipt
 */
export const useDeleteReceipt = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => receiptsRepository.delete(id),
        onSuccess: (_, id) => {
            // Remove from cache
            queryClient.removeQueries({ queryKey: receiptKeys.detail(id) });
            // Invalidate list queries
            queryClient.invalidateQueries({ queryKey: receiptKeys.lists() });
        },
    });
};

/**
 * Hook to trigger receipt processing
 */
export const useProcessReceipt = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (receiptId: string) => receiptsRepository.processReceipt(receiptId),
        onSuccess: (_, receiptId) => {
            // Invalidate the receipt to refetch with new status
            queryClient.invalidateQueries({ queryKey: receiptKeys.detail(receiptId) });
            queryClient.invalidateQueries({ queryKey: receiptKeys.lists() });
        },
    });
};
