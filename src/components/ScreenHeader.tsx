import { useTheme } from '@/hooks/useTheme';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View, ViewStyle } from 'react-native';

interface ScreenHeaderProps {
    title: string;
    subtitle?: string;
    rightAction?: {
        icon: keyof typeof Ionicons.glyphMap;
        onPress: () => void;
    };
    greeting?: string; // For Home screen
    style?: ViewStyle;
}

export function ScreenHeader({ title, subtitle, rightAction, greeting, style, showBackButton }: ScreenHeaderProps & { showBackButton?: boolean }) {
    const { colors } = useTheme();
    const router = require('expo-router').useRouter();

    return (
        <View style={[styles.header, { backgroundColor: colors.backgroundSecondary }, style]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                {showBackButton && (
                    <TouchableOpacity
                        style={[styles.backButton, { borderColor: colors.border, backgroundColor: colors.card }]}
                        onPress={() => router.back()}
                    >
                        <Ionicons name="chevron-back" size={24} color={colors.text} />
                    </TouchableOpacity>
                )}
                <View style={{ flex: 1 }}>
                    {greeting && (
                        <Text style={[styles.greeting, { color: colors.textSecondary }]}>
                            {greeting}
                        </Text>
                    )}
                    <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>{title}</Text>
                    {subtitle && (
                        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                            {subtitle}
                        </Text>
                    )}
                </View>
            </View>

            {rightAction && (
                <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                    onPress={rightAction.onPress}
                >
                    <Ionicons name={rightAction.icon} size={24} color={colors.text} />
                </TouchableOpacity>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 16,
        paddingTop: 24, // Consistent top padding
    },
    greeting: {
        fontSize: 14,
        marginBottom: 4,
        fontWeight: '500',
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: 16,
        marginTop: 4,
    },
    actionButton: {
        width: 44,
        height: 44,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
    },
    backButton: {
        width: 44,
        height: 44,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        marginRight: 12,
    },
});
