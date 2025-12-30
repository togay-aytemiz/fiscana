import { ScreenHeader } from '@/components/ScreenHeader';
import { useCategories, useCreateCategory, useDeleteCategory, useUpdateCategory } from '@/hooks/queries/useCategories';
import { useTheme } from '@/hooks/useTheme';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const COLORS = ['#FF9F1C', '#E71D36', '#2EC4B6', '#A020F0', '#3A86FF', '#FFB703', '#808080', '#4CC9F0', '#F72585', '#4361EE', '#4895EF', '#560BAD'];
const ICONS = ['cart-outline', 'restaurant-outline', 'car-outline', 'film-outline', 'heart-outline', 'receipt-outline', 'shirt-outline', 'laptop-outline', 'home-outline', 'apps-outline', 'airplane-outline', 'barbell-outline', 'book-outline', 'brush-outline', 'build-outline', 'game-controller-outline', 'gift-outline', 'paw-outline', 'school-outline', 'wallet-outline'];

export default function ManageCategoryScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const { colors } = useTheme();

    // Hooks
    const { data: categories } = useCategories();
    const createMutation = useCreateCategory();
    const updateMutation = useUpdateCategory();
    const deleteMutation = useDeleteCategory();

    const isEdit = !!id;
    const categoryToEdit = categories?.find(c => c.id === id);

    // Form State
    const [name, setName] = useState('');
    const [selectedIcon, setSelectedIcon] = useState('apps-outline');
    const [selectedColor, setSelectedColor] = useState(COLORS[0]);

    useEffect(() => {
        if (categoryToEdit) {
            setName(categoryToEdit.name);
            setSelectedIcon(categoryToEdit.icon || 'apps-outline');
            setSelectedColor(categoryToEdit.color || COLORS[0]);
        }
    }, [categoryToEdit]);

    const handleSave = async () => {
        if (!name.trim()) {
            Alert.alert('Hata', 'Lütfen kategori adı giriniz.');
            return;
        }

        try {
            if (isEdit && id) {
                await updateMutation.mutateAsync({
                    id,
                    updates: { name, icon: selectedIcon, color: selectedColor }
                });
            } else {
                await createMutation.mutateAsync({
                    name, icon: selectedIcon, color: selectedColor
                });
            }
            router.back();
        } catch (error) {
            console.error(error);
            Alert.alert('Hata', 'Kaydetme işlemi başarısız oldu.');
        }
    };

    const handleDelete = () => {
        if (!id) return;
        Alert.alert(
            'Kategoriyi Sil',
            'Bu kategoriyi silmek istediğinize emin misiniz?',
            [
                { text: 'İptal', style: 'cancel' },
                {
                    text: 'Sil',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteMutation.mutateAsync(id);
                            router.back();
                        } catch (error) {
                            Alert.alert('Hata', 'Silme işlemi başarısız oldu.');
                        }
                    }
                }
            ]
        );
    };

    const styles = createStyles(colors);
    const isLoading = createMutation.isPending || updateMutation.isPending || deleteMutation.isPending;

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScreenHeader
                title={isEdit ? 'Kategori Düzenle' : 'Yeni Kategori'}
                showBackButton
                rightAction={isEdit ? {
                    icon: 'trash-outline',
                    onPress: handleDelete
                } : undefined}
            />

            <ScrollView contentContainerStyle={styles.content}>
                {/* Preview */}
                <View style={styles.previewSection}>
                    <View style={[styles.iconPreview, { backgroundColor: selectedColor }]}>
                        <Ionicons name={selectedIcon as any} size={40} color="#fff" />
                    </View>
                    <Text style={styles.previewText}>{name || 'Kategori Adı'}</Text>
                </View>

                {/* Name Input */}
                <View style={styles.formSection}>
                    <Text style={styles.label}>Kategori Adı</Text>
                    <TextInput
                        style={styles.input}
                        value={name}
                        onChangeText={setName}
                        placeholder="Örn: Spor"
                        placeholderTextColor={colors.textMuted}
                    />
                </View>

                {/* Color Picker */}
                <View style={styles.formSection}>
                    <Text style={styles.label}>Renk Seçimi</Text>
                    <View style={styles.grid}>
                        {COLORS.map((color) => (
                            <TouchableOpacity
                                key={color}
                                style={[
                                    styles.colorOption,
                                    { backgroundColor: color },
                                    selectedColor === color && styles.selectedOption
                                ]}
                                onPress={() => setSelectedColor(color)}
                            >
                                {selectedColor === color && <Ionicons name="checkmark" size={20} color="#fff" />}
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Icon Picker */}
                <View style={styles.formSection}>
                    <Text style={styles.label}>İkon Seçimi</Text>
                    <View style={styles.grid}>
                        {ICONS.map((icon) => (
                            <TouchableOpacity
                                key={icon}
                                style={[
                                    styles.iconOption,
                                    selectedIcon === icon && { backgroundColor: colors.primaryLight, borderColor: colors.primary }
                                ]}
                                onPress={() => setSelectedIcon(icon)}
                            >
                                <Ionicons
                                    name={icon as any}
                                    size={24}
                                    color={selectedIcon === icon ? colors.primary : colors.textSecondary}
                                />
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.saveButton, isLoading && { opacity: 0.7 }]}
                    onPress={handleSave}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.saveButtonText}>{isEdit ? 'Güncelle' : 'Oluştur'}</Text>
                    )}
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const createStyles = (colors: any) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.backgroundSecondary },
    content: { padding: 20, paddingBottom: 100 },
    previewSection: { alignItems: 'center', marginBottom: 32 },
    iconPreview: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 12, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 5 },
    previewText: { fontSize: 20, fontWeight: '700', color: colors.text },
    formSection: { marginBottom: 24 },
    label: { fontSize: 13, fontWeight: '600', color: colors.textSecondary, marginBottom: 12, textTransform: 'uppercase' },
    input: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 16, fontSize: 16, color: colors.text },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    colorOption: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
    selectedOption: { borderWidth: 3, borderColor: '#fff' },
    iconOption: { width: (window.innerWidth - 40 - 36) / 4, height: 50, width: 50, borderRadius: 12, backgroundColor: colors.card, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: colors.border }, // Fixed width calculation could be better
    // Better grid item style
    footer: { padding: 20, backgroundColor: colors.backgroundSecondary, borderTopWidth: 1, borderTopColor: colors.border },
    saveButton: { backgroundColor: colors.primary, padding: 16, borderRadius: 16, alignItems: 'center', shadowColor: colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
    saveButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
