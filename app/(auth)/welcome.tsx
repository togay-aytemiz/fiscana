import { useTheme } from '@/hooks/useTheme';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function WelcomeScreen() {
    const router = useRouter();
    const { colors } = useTheme();
    const styles = createStyles(colors);

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                {/* Logo/Brand Section */}
                <View style={styles.brandSection}>
                    <View style={styles.logoPlaceholder}>
                        <Text style={styles.logoText}>📸</Text>
                    </View>
                    <Text style={styles.title}>Fiscana</Text>
                    <Text style={styles.subtitle}>
                        Fişlerinizi akıllıca takip edin, harcamalarınızı kontrol altına alın
                    </Text>
                </View>

                {/* Features Section */}
                <View style={styles.featuresSection}>
                    <FeatureItem
                        icon="📷"
                        title="Fişleri Tarayın"
                        description="Fotoğraf çekerek fişlerinizi kaydedin"
                        colors={colors}
                    />
                    <FeatureItem
                        icon="🤖"
                        title="Otomatik Okuma"
                        description="AI ile fiş bilgilerini otomatik çıkarın"
                        colors={colors}
                    />
                    <FeatureItem
                        icon="📊"
                        title="Analiz Edin"
                        description="Harcamalarınızı kategorilere göre analiz edin"
                        colors={colors}
                    />
                </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.buttonSection}>
                <TouchableOpacity
                    style={styles.primaryButton}
                    onPress={() => router.push('/(auth)/signup')}
                >
                    <Text style={styles.primaryButtonText}>Başlayın</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={() => router.push('/(auth)/login')}
                >
                    <Text style={styles.secondaryButtonText}>Zaten hesabınız var mı? Giriş yapın</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

function FeatureItem({ icon, title, description, colors }: { icon: string; title: string; description: string; colors: any }) {
    return (
        <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            padding: 16,
            backgroundColor: colors.backgroundSecondary,
            borderRadius: 12,
        }}>
            <Text style={{ fontSize: 32, marginRight: 16 }}>{icon}</Text>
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
        backgroundColor: colors.background,
    },
    content: {
        flex: 1,
        paddingHorizontal: 24,
        justifyContent: 'center',
    },
    brandSection: {
        alignItems: 'center',
        marginBottom: 48,
    },
    logoPlaceholder: {
        width: 100,
        height: 100,
        borderRadius: 24,
        backgroundColor: colors.primaryLight,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    logoText: {
        fontSize: 48,
    },
    title: {
        fontSize: 32,
        fontWeight: '700',
        color: colors.text,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: colors.textSecondary,
        textAlign: 'center',
        lineHeight: 24,
    },
    featuresSection: {
        gap: 16,
    },
    buttonSection: {
        paddingHorizontal: 24,
        paddingBottom: 24,
        gap: 12,
    },
    primaryButton: {
        backgroundColor: colors.primary,
        height: 56,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    primaryButtonText: {
        color: '#ffffff',
        fontSize: 18,
        fontWeight: '600',
    },
    secondaryButton: {
        height: 48,
        justifyContent: 'center',
        alignItems: 'center',
    },
    secondaryButtonText: {
        color: colors.primary,
        fontSize: 16,
        fontWeight: '500',
    },
});
