import { z } from 'zod';

/**
 * Receipt form validation schema
 */
export const receiptSchema = z.object({
    merchantName: z.string().optional(),
    categoryId: z.string().uuid().optional().nullable(),
    currency: z.string().default('TRY'),
    totalAmount: z
        .number()
        .min(0, 'Tutar negatif olamaz')
        .optional()
        .nullable(),
    taxAmount: z
        .number()
        .min(0, 'Vergi tutarı negatif olamaz')
        .optional()
        .nullable(),
    receiptDate: z.string().optional().nullable(),
    notes: z.string().max(500, 'Notlar en fazla 500 karakter olabilir').optional(),
    tags: z.array(z.string()).optional(),
});

export type ReceiptFormData = z.infer<typeof receiptSchema>;

/**
 * Category form validation schema
 */
export const categorySchema = z.object({
    name: z
        .string()
        .min(1, 'Kategori adı gereklidir')
        .min(2, 'Kategori adı en az 2 karakter olmalıdır')
        .max(50, 'Kategori adı en fazla 50 karakter olabilir'),
    icon: z.string().optional(),
    color: z
        .string()
        .regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Geçerli bir renk kodu giriniz')
        .optional(),
});

export type CategoryFormData = z.infer<typeof categorySchema>;

/**
 * Receipt item validation schema
 */
export const receiptItemSchema = z.object({
    name: z
        .string()
        .min(1, 'Ürün adı gereklidir')
        .max(200, 'Ürün adı en fazla 200 karakter olabilir'),
    quantity: z
        .number()
        .min(0, 'Miktar negatif olamaz')
        .optional()
        .nullable(),
    unit: z.string().optional(),
    unitPrice: z
        .number()
        .min(0, 'Birim fiyat negatif olamaz')
        .optional()
        .nullable(),
    lineTotal: z
        .number()
        .min(0, 'Toplam tutar negatif olamaz')
        .optional()
        .nullable(),
});

export type ReceiptItemFormData = z.infer<typeof receiptItemSchema>;
