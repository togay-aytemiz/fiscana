import { AnimatedContent } from '@/components/AnimatedContent';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useReceipts } from '@/hooks/queries/useReceipts';
import { useTheme } from '@/hooks/useTheme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const { data: receipts, isLoading, refetch } = useReceipts();
  const styles = createStyles(colors, isDark);

  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

  const todayTotal = receipts?.filter(r =>
    r.receipt_date?.startsWith(todayStr) || r.created_at.startsWith(todayStr)
  ).reduce((sum, r) => sum + (r.total_amount || 0), 0) || 0;

  const monthTotal = receipts?.filter(r => {
    const date = new Date(r.receipt_date || r.created_at);
    return date >= monthStart;
  }).reduce((sum, r) => sum + (r.total_amount || 0), 0) || 0;

  const receiptCount = receipts?.length || 0;
  const recentReceipts = receipts?.slice(0, 5) || [];

  const renderReceiptItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.receiptItem}
      onPress={() => router.push({ pathname: '/receipt-detail', params: { id: item.id } })} // Navigation
    >
      <View style={styles.receiptIcon}>
        <Ionicons
          name={item.status === 'processed' ? 'checkmark-circle' : 'time-outline'}
          size={20}
          color={item.status === 'processed' ? colors.success : colors.warning}
        />
      </View>
      <View style={styles.receiptInfo}>
        {/* Merchant Name Added */}
        <Text style={styles.merchantName}>{item.merchant_name || 'Bilinmeyen İşyeri'}</Text>
        <Text style={styles.receiptDate}>
          {new Date(item.receipt_date || item.created_at).toLocaleDateString('tr-TR')}
        </Text>
      </View>
      <Text style={styles.receiptAmount}>
        ₺{(item.total_amount || 0).toFixed(2)}
      </Text>
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </TouchableOpacity>
  );

  const renderEmptyReceipts = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <Ionicons name="camera-outline" size={48} color={colors.textMuted} />
      </View>
      <Text style={styles.emptyTitle}>Henüz fiş eklemedin</Text>
      <Text style={styles.emptySubtitle}>Kamera butonuna basarak ilk fişini ekle</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Fiscana" />

      <AnimatedContent>
        <FlatList
          data={recentReceipts}
          keyExtractor={(item) => item.id}
          renderItem={renderReceiptItem}
          ListHeaderComponent={() => (
            <View style={styles.content}>
              <View style={styles.statsRow}>
                <View style={styles.statCard}>
                  <View style={styles.statHeader}>
                    <Text style={styles.statLabel}>Bugün</Text>
                    <Ionicons name="calendar-outline" size={18} color={colors.primary} />
                  </View>
                  <Text style={styles.statAmount}>₺{todayTotal.toFixed(0)}</Text>
                </View>
                <View style={styles.statCard}>
                  <View style={styles.statHeader}>
                    <Text style={styles.statLabel}>Bu Ay</Text>
                    <Ionicons name="trending-up-outline" size={18} color={colors.primary} />
                  </View>
                  <Text style={styles.statAmount}>₺{monthTotal.toFixed(0)}</Text>
                </View>
              </View>

              {receiptCount === 0 && (
                <TouchableOpacity
                  style={styles.onboardingBanner}
                  onPress={() => router.push('/(tabs)/capture')}
                >
                  <Ionicons name="sparkles" size={20} color={colors.primary} />
                  <Text style={styles.onboardingText}>
                    İlk fişini ekle ve harcamalarını takip etmeye başla!
                  </Text>
                </TouchableOpacity>
              )}

              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Son Fişler</Text>
                <Text style={styles.sectionCount}>{receiptCount} fiş</Text>
              </View>
            </View>
          )}
          ListEmptyComponent={renderEmptyReceipts}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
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
    </SafeAreaView>
  );
}

const createStyles = (colors: any, isDark: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundSecondary,
  },
  content: {
    paddingTop: 8,
  },
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 120,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.text,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  statAmount: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
  },
  onboardingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: isDark ? colors.primaryLight : '#EEF6FF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    gap: 12,
  },
  onboardingText: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  sectionCount: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  receiptItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  receiptIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  receiptInfo: {
    flex: 1,
  },
  // New Style
  merchantName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
  receiptDate: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  receiptAmount: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
    marginRight: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.backgroundTertiary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
