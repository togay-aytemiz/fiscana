import { AnimatedContent } from '@/components/AnimatedContent';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useCategories } from '@/hooks/queries/useCategories';
import { useTheme } from '@/hooks/useTheme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CategoriesScreen() {
    const { colors } = useTheme();
    const router = useRouter();
    const { data: categories, isLoading } = useCategories();

    const styles = createStyles(colors);

    if (isLoading) {
        return (
            <SafeAreaView style={styles.container}>
                <ScreenHeader title="Kategorilerim" showBackButton />
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            </SafeAreaView>
        );
    }

    const renderItem = ({ item }: { item: any }) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => router.push({ pathname: '/categories/manage', params: { id: item.id } })}
        >
            <View style={[styles.iconContainer, { backgroundColor: item.color || colors.primary }]}>
                <Ionicons name={item.icon as any || 'apps-outline'} size={24} color="#fff" />
            </View>
            <Text style={styles.categoryName}>{item.name}</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScreenHeader
                title="Kategorilerim"
                showBackButton
                rightAction={{
                    icon: 'add',
                    onPress: () => router.push('/categories/manage')
                }}
            />

            <AnimatedContent>
                <FlatList
                    data={categories}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>Henüz kategori eklenmemiş.</Text>
                        </View>
                    }
                />
            </AnimatedContent>
        </SafeAreaView>
    );
}

const createStyles = (colors: any) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.backgroundSecondary },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    listContent: { padding: 20 },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.card,
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: colors.border,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    categoryName: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
        flex: 1,
    },
    emptyContainer: { padding: 20, alignItems: 'center' },
    emptyText: { color: colors.textSecondary },
});
