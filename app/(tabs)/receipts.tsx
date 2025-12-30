import { AnimatedContent } from '@/components/AnimatedContent';
import { BottomSheet } from '@/components/BottomSheet';
import { ScreenHeader } from '@/components/ScreenHeader';
import { getCategoryLabel } from '@/constants/categories';
import { useReceipts } from '@/hooks/queries/useReceipts';
import { useTheme } from '@/hooks/useTheme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, RefreshControl, SectionList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type DateFilterType = 'all' | 'today' | 'week' | 'month';
type StatusFilterType = 'all' | 'processed' | 'processing';

export default function ReceiptsScreen() {
    const { colors, isDark } = useTheme();
    const { data: receipts, isLoading, error, refetch } = useReceipts();
    const router = useRouter();

    // Filter State
    const [isFilterVisible, setFilterVisible] = useState(false);
    const [dateFilter, setDateFilter] = useState<DateFilterType>('all');
    const [statusFilter, setStatusFilter] = useState<StatusFilterType>('all');

    const styles = createStyles(colors);

    // Filter Logic
    const filteredReceipts = useMemo(() => {
        return receipts?.filter(item => {
            if (statusFilter !== 'all' && item.status !== statusFilter) return false;

            if (dateFilter !== 'all') {
                const date = new Date(item.receipt_date || item.created_at);
                const today = new Date();

                if (dateFilter === 'today') {
                    return date.toDateString() === today.toDateString();
                }
                if (dateFilter === 'week') {
                    const weekAgo = new Date(today.setDate(today.getDate() - 7));
                    return date >= weekAgo;
                }
                if (dateFilter === 'month') {
                    const monthAgo = new Date(new Date().setMonth(new Date().getMonth() - 1));
                    return date >= monthAgo;
                }
            }
            return true;
        });
    }, [receipts, statusFilter, dateFilter]); // Memoize filter

    const activeFiltersCount = (dateFilter !== 'all' ? 1 : 0) + (statusFilter !== 'all' ? 1 : 0);

    // Grouping Logic
    const sections = useMemo(() => {
        if (!filteredReceipts) return [];

        const groups: { [key: string]: any[] } = {};

        filteredReceipts.forEach(item => {
            // Use receipt_date first, fallback to greated_at
            const dateVal = item.receipt_date || item.created_at;
            const date = new Date(dateVal);
            const dateKey = date.toISOString().split('T')[0]; // YYYY-MM-DD grouping

            if (!groups[dateKey]) groups[dateKey] = [];
            groups[dateKey].push(item);
        });

        // Sort dates descending
        const sortedKeys = Object.keys(groups).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

        return sortedKeys.map(dateKey => {
            const date = new Date(dateKey);
            const today = new Date();
            const yesterday = new Date();
            yesterday.setDate(today.getDate() - 1);

            let title = date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });

            // Check formatted string match to ignore time differences (simple check)
            const dStr = dateKey;
            const tStr = today.toISOString().split('T')[0];
            const yStr = yesterday.toISOString().split('T')[0];

            if (dStr === tStr) title = 'Bugün';
            else if (dStr === yStr) title = 'Dün';

            return { title, data: groups[dateKey] };
        });
    }, [filteredReceipts]);

    const { data: categories } = useCategories();

    const getCategoryDisplay = (item: any) => {
        if (item.category_id && categories) {
            const cat = categories.find(c => c.id === item.category_id);
            if (cat) return { name: cat.name, icon: cat.icon, color: cat.color };
        }
        // Fallback for old data: Map known text keys or show raw text
        const label = getCategoryLabel(item.category);
        return { name: label, icon: 'pricetag-outline', color: colors.textSecondary };
    };

    const renderReceiptItem = ({ item }: { item: any }) => {
        const catDisplay = getCategoryDisplay(item);

        return (
            <TouchableOpacity
                style={styles.card}
                onPress={() => router.push({ pathname: '/receipt-detail', params: { id: item.id } })}
            >
                <View style={styles.cardRow}>
                    <Text style={styles.merchantName}>{item.merchant_name || 'Bilinmeyen İşyeri'}</Text>
                    <Text style={styles.amount}>₺{(item.total_amount || 0).toFixed(2)}</Text>
                </View>

                <View style={styles.cardRowSecondary}>
                    <View style={styles.categoryContainer}>
                        <Ionicons
                            name={catDisplay.icon as any || 'pricetag-outline'}
                            size={14}
                            color={catDisplay.color || colors.textSecondary}
                            style={{ marginRight: 4 }}
                        />
                        <Text style={[styles.category, catDisplay.color && { color: catDisplay.color }]}>
                            {catDisplay.name}
                        </Text>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    const renderSectionHeader = ({ section: { title } }: { section: { title: string } }) => (
        <View style={styles.sectionHeader}>
            <Text style={styles.sectionHeaderText}>{title}</Text>
        </View>
    );

    const renderEmptyState = () => (
        <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
                <Ionicons name="receipt-outline" size={64} color={colors.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>
                {activeFiltersCount > 0 ? 'Sonuç bulunamadı' : 'Henüz fişiniz yok'}
            </Text>
            <Text style={styles.emptySubtitle}>
                {activeFiltersCount > 0 ? 'Filtreleri değiştirmeyi deneyin' : 'Harcamalarınızı takip etmek için ilk fişinizi ekleyin'}
            </Text>
        </View>
    );

    if (isLoading && !receipts) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                <ScreenHeader title="Fişlerim" />
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            </SafeAreaView>
        );
    }

    if (error) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                <ScreenHeader title="Fişlerim" />
                <View style={styles.errorContainer}>
                    <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
                    <Text style={styles.errorText}>Fişler yüklenirken bir hata oluştu</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScreenHeader
                title="Fişlerim"
                rightAction={{
                    icon: activeFiltersCount > 0 ? "funnel" : "funnel-outline",
                    onPress: () => setFilterVisible(true)
                }}
            />

            <AnimatedContent>
                <SectionList
                    sections={sections}
                    renderItem={renderReceiptItem}
                    renderSectionHeader={renderSectionHeader}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={renderEmptyState}
                    showsVerticalScrollIndicator={false}
                    stickySectionHeadersEnabled={false} // Clean look
                    refreshControl={
                        <RefreshControl
                            refreshing={isLoading}
                            onRefresh={refetch}
                            tintColor={colors.primary}
                            colors={[colors.primary]}
                        />
                    }
                />
            </AnimatedContent>

            <BottomSheet
                visible={isFilterVisible}
                onClose={() => setFilterVisible(false)}
                title="Sonuçları Filtrele"
            >
                <View style={styles.filterSection}>
                    <Text style={styles.filterLabel}>Tarih</Text>
                    <View style={styles.filterOptions}>
                        <FilterChip label="Tümü" selected={dateFilter === 'all'} onPress={() => setDateFilter('all')} colors={colors} />
                        <FilterChip label="Bugün" selected={dateFilter === 'today'} onPress={() => setDateFilter('today')} colors={colors} />
                        <FilterChip label="Bu Hafta" selected={dateFilter === 'week'} onPress={() => setDateFilter('week')} colors={colors} />
                        <FilterChip label="Bu Ay" selected={dateFilter === 'month'} onPress={() => setDateFilter('month')} colors={colors} />
                    </View>
                </View>

                <View style={styles.filterSection}>
                    <Text style={styles.filterLabel}>Durum</Text>
                    <View style={styles.filterOptions}>
                        <FilterChip label="Tümü" selected={statusFilter === 'all'} onPress={() => setStatusFilter('all')} colors={colors} />
                        <FilterChip label="İşlendi" selected={statusFilter === 'processed'} onPress={() => setStatusFilter('processed')} colors={colors} />
                        <FilterChip label="İşleniyor" selected={statusFilter === 'processing'} onPress={() => setStatusFilter('processing')} colors={colors} />
                    </View>
                </View>

                <TouchableOpacity
                    style={styles.applyButton}
                    onPress={() => setFilterVisible(false)}
                >
                    <Text style={styles.applyButtonText}>Uygula ({filteredReceipts?.length || 0} Sonuç)</Text>
                </TouchableOpacity>
            </BottomSheet>
        </SafeAreaView>
    );
}

function FilterChip({ label, selected, onPress, colors }: { label: string, selected: boolean, onPress: () => void, colors: any }) {
    return (
        <TouchableOpacity
            style={[
                {
                    paddingHorizontal: 16,
                    paddingVertical: 10,
                    borderRadius: 12,
                    borderWidth: 1,
                    marginRight: 8,
                    marginBottom: 8,
                    minWidth: 70,
                    alignItems: 'center'
                },
                selected
                    ? { backgroundColor: colors.primary, borderColor: colors.primary }
                    : { backgroundColor: 'transparent', borderColor: colors.border }
            ]}
            onPress={onPress}
        >
            <Text style={{
                fontSize: 14,
                fontWeight: '600',
                color: selected ? '#fff' : colors.text
            }}>
                {label}
            </Text>
        </TouchableOpacity>
    );
}

const createStyles = (colors: any) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.backgroundSecondary },
    listContent: { padding: 24, paddingBottom: 120 },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
    errorText: { color: colors.error, marginTop: 12, fontSize: 16, textAlign: 'center' },

    // Section Header
    sectionHeader: { marginBottom: 12, marginTop: 8 },
    sectionHeaderText: { fontSize: 14, fontWeight: '600', color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5 },

    // Card Styles
    card: {
        backgroundColor: colors.card,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12, // Reduced margin
        borderWidth: 1,
        borderColor: colors.border,
        shadowColor: colors.text,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    cardRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    cardRowSecondary: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    merchantName: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
        flex: 1,
        marginRight: 12,
    },
    amount: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.text,
    },
    categoryContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.backgroundSecondary, // Subtle bg
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    category: {
        fontSize: 12,
        color: colors.textSecondary,
        fontWeight: '500',
    },

    // Same as before
    emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 48 },
    emptyIcon: { width: 120, height: 120, borderRadius: 60, backgroundColor: colors.backgroundTertiary, justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
    emptyTitle: { fontSize: 18, fontWeight: '600', color: colors.text, marginBottom: 8 },
    emptySubtitle: { fontSize: 14, color: colors.textSecondary, textAlign: 'center', lineHeight: 20 },
    filterSection: { marginBottom: 32 },
    filterLabel: { fontSize: 16, fontWeight: '600', color: colors.text, marginBottom: 12 },
    filterOptions: { flexDirection: 'row', flexWrap: 'wrap' },
    applyButton: { backgroundColor: colors.primary, padding: 16, borderRadius: 16, alignItems: 'center', marginTop: 8, shadowColor: colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
    applyButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
