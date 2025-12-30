
export const CATEGORIES = [
    { id: 'market', label: 'Gıda & Market', icon: 'cart-outline' },
    { id: 'food', label: 'Kafe & Restoran', icon: 'restaurant-outline' },
    { id: 'transport', label: 'Ulaşım', icon: 'car-outline' },
    { id: 'entertainment', label: 'Eğlence', icon: 'film-outline' },
    { id: 'health', label: 'Sağlık', icon: 'heart-outline' },
    { id: 'bills', label: 'Faturalar', icon: 'receipt-outline' },
    { id: 'clothing', label: 'Giyim', icon: 'shirt-outline' },
    { id: 'tech', label: 'Teknoloji', icon: 'laptop-outline' },
    { id: 'home', label: 'Ev & Yaşam', icon: 'home-outline' },
    { id: 'other', label: 'Diğer', icon: 'apps-outline' },
];

export const getCategoryLabel = (id: string) => {
    const category = CATEGORIES.find(c => c.id === id);
    return category ? category.label : 'Diğer';
};

export const getCategoryIcon = (id: string) => {
    const category = CATEGORIES.find(c => c.id === id);
    return category ? category.icon : 'apps-outline'; // fallback icon
};
