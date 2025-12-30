// Database types for Fiscana
// These types mirror the Supabase database schema

export type ReceiptStatus = 'uploaded' | 'processing' | 'processed' | 'failed';

export interface Profile {
    id: string;
    full_name: string | null;
    avatar_url: string | null;
    created_at: string;
    updated_at: string;
}

export interface Category {
    id: string;
    user_id: string | null;
    name: string;
    icon: string | null;
    color: string | null;
    is_system: boolean;
    created_at: string;
    updated_at: string;
}

export interface Merchant {
    id: string;
    user_id: string;
    name: string;
    normalized_name: string;
    logo_url: string | null;
    address: string | null;
    created_at: string;
    updated_at: string;
}

export interface Receipt {
    id: string;
    user_id: string;
    merchant_id: string | null;
    category_id: string | null;
    currency: string;
    total_amount: number | null;
    tax_amount: number | null;
    subtotal_amount: number | null;
    receipt_date: string | null;
    receipt_number: string | null;
    image_path: string;
    thumbnail_path: string | null;
    status: ReceiptStatus;
    raw_text: string | null;
    processing_error: string | null;
    processed_at: string | null;
    notes: string | null;
    tags: string[] | null;
    created_at: string;
    updated_at: string;
    // Relations (joined data)
    merchant?: Merchant | null;
    category?: Category | null;
    items?: ReceiptItem[];
}

export interface ReceiptItem {
    id: string;
    receipt_id: string;
    name: string;
    description: string | null;
    quantity: number | null;
    unit: string | null;
    unit_price: number | null;
    line_total: number | null;
    category_id: string | null;
    position: number | null;
    created_at: string;
    updated_at: string;
    // Relations
    category?: Category | null;
}

// Insert types (for creating new records)
export interface ProfileInsert {
    id: string;
    full_name?: string | null;
    avatar_url?: string | null;
}

export interface CategoryInsert {
    name: string;
    icon?: string | null;
    color?: string | null;
    is_system?: boolean;
}

export interface MerchantInsert {
    name: string;
    normalized_name: string;
    logo_url?: string | null;
    address?: string | null;
}

export interface ReceiptInsert {
    merchant_id?: string | null;
    category_id?: string | null;
    currency?: string;
    total_amount?: number | null;
    tax_amount?: number | null;
    subtotal_amount?: number | null;
    receipt_date?: string | null;
    receipt_number?: string | null;
    image_path: string;
    thumbnail_path?: string | null;
    status?: ReceiptStatus;
    raw_text?: string | null;
    notes?: string | null;
    tags?: string[] | null;
}

export interface ReceiptItemInsert {
    receipt_id: string;
    name: string;
    description?: string | null;
    quantity?: number | null;
    unit?: string | null;
    unit_price?: number | null;
    line_total?: number | null;
    category_id?: string | null;
    position?: number | null;
}

// Update types (for updating existing records)
export interface ProfileUpdate {
    full_name?: string | null;
    avatar_url?: string | null;
}

export interface CategoryUpdate {
    name?: string;
    icon?: string | null;
    color?: string | null;
}

export interface MerchantUpdate {
    name?: string;
    normalized_name?: string;
    logo_url?: string | null;
    address?: string | null;
}

export interface ReceiptUpdate {
    merchant_id?: string | null;
    category_id?: string | null;
    currency?: string;
    total_amount?: number | null;
    tax_amount?: number | null;
    subtotal_amount?: number | null;
    receipt_date?: string | null;
    receipt_number?: string | null;
    image_path?: string;
    thumbnail_path?: string | null;
    status?: ReceiptStatus;
    raw_text?: string | null;
    processing_error?: string | null;
    processed_at?: string | null;
    notes?: string | null;
    tags?: string[] | null;
}

export interface ReceiptItemUpdate {
    name?: string;
    description?: string | null;
    quantity?: number | null;
    unit?: string | null;
    unit_price?: number | null;
    line_total?: number | null;
    category_id?: string | null;
    position?: number | null;
}

// Database schema type for Supabase client
export interface Database {
    public: {
        Tables: {
            profiles: {
                Row: Profile;
                Insert: ProfileInsert;
                Update: ProfileUpdate;
            };
            categories: {
                Row: Category;
                Insert: CategoryInsert;
                Update: CategoryUpdate;
            };
            merchants: {
                Row: Merchant;
                Insert: MerchantInsert;
                Update: MerchantUpdate;
            };
            receipts: {
                Row: Receipt;
                Insert: ReceiptInsert;
                Update: ReceiptUpdate;
            };
            receipt_items: {
                Row: ReceiptItem;
                Insert: ReceiptItemInsert;
                Update: ReceiptItemUpdate;
            };
        };
        Enums: {
            receipt_status: ReceiptStatus;
        };
    };
}
