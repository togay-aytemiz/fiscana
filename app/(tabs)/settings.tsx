import { AnimatedContent } from '@/components/AnimatedContent';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SettingsScreen() {
    const { user, signOut, isLoading } = useAuth();
    const { colors } = useTheme();
    const router = useRouter();

    const handleLogout = () => {
        Alert.alert(
            'Çıkış Yap',
            'Hesabınızdan çıkış yapmak istediğinize emin misiniz?',
            [
                { text: 'İptal', style: 'cancel' },
                {
                    text: 'Çıkış Yap',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await signOut();
                            // Force navigation to login screen after logout
                            router.replace('/(auth)/welcome');
                        } catch (error) {
                            Alert.alert('Hata', 'Çıkış yapılırken bir hata oluştu');
                        }
                    },
                },
            ]
        );
    };

    const appVersion = Constants.expoConfig?.version || '1.0.0';

    const styles = createStyles(colors);

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScreenHeader title="Profil" />

            <AnimatedContent>
                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* User Info Section */}
                    <View style={styles.section}>
                        <View style={styles.userCard}>
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>
                                    {user?.email?.charAt(0).toUpperCase() || 'U'}
                                </Text>
                            </View>
                            <View style={styles.userInfo}>
                                <Text style={styles.userName}>
                                    {user?.user_metadata?.full_name || 'Kullanıcı'}
                                </Text>
                                <Text style={styles.userEmail}>{user?.email}</Text>
                            </View>
                        </View>
                    </View>

                    {/* Account Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Hesap</Text>
                        <View style={styles.menuGroup}>
                            <MenuItem
                                icon="person-outline"
                                title="Profil Düzenle"
                                colors={colors}
                                onPress={() => Alert.alert('Bilgi', 'Bu özellik yakında eklenecek')}
                            />
                            <MenuItem
                                icon="notifications-outline"
                                title="Bildirimler"
                                colors={colors}
                                onPress={() => Alert.alert('Bilgi', 'Bu özellik yakında eklenecek')}
                            />
                            <MenuItem
                                icon="lock-closed-outline"
                                title="Gizlilik"
                                colors={colors}
                                onPress={() => Alert.alert('Bilgi', 'Bu özellik yakında eklenecek')}
                                isLast
                            />
                        </View>
                    </View>

                    {/* Preferences Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Tercihler</Text>
                        <View style={styles.menuGroup}>
                            <MenuItem
                                icon="pricetags-outline"
                                title="Kategorilerim"
                                colors={colors}
                                onPress={() => router.push('/categories')}
                            />
                            <MenuItem
                                icon="card-outline"
                                title="Para Birimi"
                                subtitle="TRY"
                                colors={colors}
                                onPress={() => Alert.alert('Bilgi', 'Bu özellik yakında eklenecek')}
                                isLast
                            />
                        </View>
                    </View>

                    {/* Support Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Destek</Text>
                        <View style={styles.menuGroup}>
                            <MenuItem
                                icon="help-circle-outline"
                                title="Yardım"
                                colors={colors}
                                onPress={() => Alert.alert('Bilgi', 'Bu özellik yakında eklenecek')}
                            />
                            <MenuItem
                                icon="chatbubble-outline"
                                title="Geri Bildirim"
                                colors={colors}
                                onPress={() => Alert.alert('Bilgi', 'Bu özellik yakında eklenecek')}
                            />
                            <MenuItem
                                icon="document-text-outline"
                                title="Kullanım Koşulları"
                                colors={colors}
                                onPress={() => Alert.alert('Bilgi', 'Bu özellik yakında eklenecek')}
                                isLast
                            />
                        </View>
                    </View>

                    {/* Logout Button */}
                    <View style={styles.logoutSection}>
                        <TouchableOpacity
                            style={styles.logoutButton}
                            onPress={handleLogout}
                            disabled={isLoading}
                        >
                            <Ionicons name="log-out-outline" size={24} color={colors.error} />
                            <Text style={styles.logoutText}>
                                {isLoading ? 'Çıkış yapılıyor...' : 'Çıkış Yap'}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* App Version */}
                    <View style={styles.footer}>
                        <Text style={styles.versionText}>Fiscana v{appVersion}</Text>
                    </View>
                </ScrollView>
            </AnimatedContent>
        </SafeAreaView>
    );
}

// MenuItem and styles remain unchanged
function MenuItem({
    icon,
    title,
    subtitle,
    colors,
    onPress,
    isLast = false
}: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle?: string;
    colors: any;
    onPress: () => void;
    isLast?: boolean;
}) {
    return (
        <TouchableOpacity
            style={[
                {
                    flexDirection: 'row',
                    alignItems: 'center',
                    padding: 16,
                    borderBottomWidth: isLast ? 0 : 1,
                    borderBottomColor: colors.borderLight,
                }
            ]}
            onPress={onPress}
        >
            <View style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                backgroundColor: colors.backgroundSecondary,
                justifyContent: 'center',
                alignItems: 'center',
                marginRight: 12,
            }}>
                <Ionicons name={icon} size={22} color={colors.textSecondary} />
            </View>
            <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 16, color: colors.text }}>{title}</Text>
                {subtitle && <Text style={{ fontSize: 14, color: colors.textSecondary, marginTop: 2 }}>{subtitle}</Text>}
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </TouchableOpacity>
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
        paddingBottom: 120, // Increased
    },
    section: {
        marginTop: 24,
        paddingHorizontal: 24,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.textSecondary,
        marginBottom: 12,
        textTransform: 'uppercase',
    },
    userCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: colors.card,
        borderRadius: 16,
    },
    avatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: colors.avatarBackground,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    avatarText: {
        fontSize: 24,
        fontWeight: '700',
        color: colors.avatarText,
    },
    userInfo: {
        flex: 1,
    },
    userName: {
        fontSize: 18,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 4,
    },
    userEmail: {
        fontSize: 14,
        color: colors.textSecondary,
    },
    menuGroup: {
        backgroundColor: colors.card,
        borderRadius: 16,
        overflow: 'hidden',
    },
    logoutSection: {
        marginTop: 24,
        paddingHorizontal: 24,
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        backgroundColor: colors.errorLight,
        borderRadius: 16,
    },
    logoutText: {
        marginLeft: 8,
        fontSize: 16,
        fontWeight: '600',
        color: colors.error,
    },
    footer: {
        marginTop: 32,
        padding: 24,
        alignItems: 'center',
    },
    versionText: {
        fontSize: 14,
        color: colors.textMuted,
    },
});
