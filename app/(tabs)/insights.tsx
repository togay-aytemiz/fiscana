import { AnimatedContent } from '@/components/AnimatedContent';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useTheme } from '@/hooks/useTheme';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function InsightsScreen() {
    const { colors } = useTheme();
    const styles = createStyles(colors);
    const [refreshing, setRefreshing] = useState(false);

    const onRefresh = () => {
        setRefreshing(true);
        // Mock refresh delay since there's no real data yet
        setTimeout(() => {
            setRefreshing(false);
        }, 1500);
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScreenHeader title="Analiz" />

            <AnimatedContent>
                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor={colors.primary}
                            colors={[colors.primary]}
                        />
                    }
                >
                    {/* Coming Soon State */}
                    <View style={styles.comingSoon}>
                        <View style={styles.iconContainer}>
                            <Ionicons name="bar-chart-outline" size={80} color={colors.primary} />
                        </View>
                        <Text style={styles.comingSoonTitle}>Yakında!</Text>
                        <Text style={styles.comingSoonText}>
                            Bu bölümde harcamalarınızı kategorilere göre analiz edebilecek,
                            grafikler ve raporlar görüntüleyebileceksiniz.
                        </Text>

                        {/* Feature Preview */}
                        <View style={styles.featurePreview}>
                            <FeatureItem
                                icon="pie-chart-outline"
                                title="Kategori Dağılımı"
                                description="Harcamalarınızın kategori bazlı dağılımını görün"
                                colors={colors}
                            />
                            <FeatureItem
                                icon="trending-up-outline"
                                title="Aylık Trend"
                                description="Ay bazlı harcama trendlerinizi takip edin"
                                colors={colors}
                            />
                            <FeatureItem
                                icon="calculator-outline"
                                title="Bütçe Takibi"
                                description="Belirlediğiniz bütçelere ne kadar uyduğunuzu görün"
                                colors={colors}
                            />
                        </View>
                    </View>
                </ScrollView>
            </AnimatedContent>
        </SafeAreaView>
    );
}

function FeatureItem({ icon, title, description, colors }: { icon: string; title: string; description: string; colors: any }) {
    return (
        <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            padding: 16,
            backgroundColor: colors.card,
            borderRadius: 12,
            marginBottom: 12,
            borderWidth: 1,
            borderColor: colors.borderLight,
        }}>
            <View style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                backgroundColor: colors.primaryLight,
                justifyContent: 'center',
                alignItems: 'center',
                marginRight: 16,
            }}>
                <Ionicons name={icon as keyof typeof Ionicons.glyphMap} size={24} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text, marginBottom: 4 }}>{title}</Text>
                <Text style={{ fontSize: 14, color: colors.textSecondary }}>{description}</Text>
            </View>
        </View>
    );
}

const createStyles = (colors: any) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.backgroundSecondary,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 120,
    },
    comingSoon: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 32,
        alignItems: 'center',
    },
    iconContainer: {
        width: 140,
        height: 140,
        borderRadius: 70,
        backgroundColor: colors.primaryLight,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    comingSoonTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: colors.text,
        marginBottom: 12,
    },
    comingSoonText: {
        fontSize: 16,
        color: colors.textSecondary,
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: 32,
    },
    featurePreview: {
        width: '100%',
    },
});
