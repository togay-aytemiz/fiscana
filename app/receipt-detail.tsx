import { BottomSheet } from '@/components/BottomSheet';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useCategories } from '@/hooks/queries/useCategories';
import { useReceipt, useUpdateReceipt } from '@/hooks/queries/useReceipts'; // Import useUpdateReceipt
import { useTheme } from '@/hooks/useTheme';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { BlurView } from 'expo-blur';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    Image,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

export default function ReceiptDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const { colors, isDark } = useTheme();

    // Queries & Mutations
    const { data: receipt, isLoading } = useReceipt(id);
    const { data: categories, isLoading: isLoadingCategories } = useCategories();
    const updateMutation = useUpdateReceipt();

    // Form State
    const [merchantName, setMerchantName] = useState('');
    const [amount, setAmount] = useState('');
    const [date, setDate] = useState(new Date());
    const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
    const [previewVisible, setPreviewVisible] = useState(false);

    // UI State
    const [showDatePicker, setShowDatePicker] = useState(false);

    // Initial Data Load
    useEffect(() => {
        if (receipt && categories) {
            setMerchantName(receipt.merchant_name || '');
            setAmount(receipt.total_amount?.toString() || '');
            setDate(new Date(receipt.receipt_date || receipt.created_at));

            // Logic to handle both ID (new) and Name (old)
            let catId = receipt.category_id;
            if (!catId && receipt.category) {
                // Try to match by name for legacy data
                const matchingCat = categories.find(c => c.name === receipt.category);
                if (matchingCat) catId = matchingCat.id;
            }
            // If still no ID found (e.g. system default mismatch), set empty or first available?
            // Better to keep empty to force user selection or show 'Other'
            setSelectedCategoryId(catId || '');
        }
    }, [receipt, categories]);

    const handleSave = async () => {
        if (!id) return;

        try {
            // Find Name for fallback text column
            const selectedCatObj = categories?.find(c => c.id === selectedCategoryId);
            const categoryName = selectedCatObj ? selectedCatObj.name : 'Diğer';

            await updateMutation.mutateAsync({
                id,
                updates: {
                    merchant_name: merchantName,
                    total_amount: parseFloat(amount) || 0,
                    receipt_date: date.toISOString().split('T')[0],
                    category_id: selectedCategoryId || null,
                    category: categoryName, // Update legacy text column too
                }
            });
            router.back();
        } catch (error) {
            console.error(error);
            alert('Güncelleme hatası');
        }
    };

    const onDateChange = (_: any, selectedDate?: Date) => {
        const currentDate = selectedDate || date;
        if (Platform.OS === 'android') {
            setShowDatePicker(false);
        }
        setDate(currentDate);
    };

    const styles = createStyles(colors);

    if (isLoading) {
        return (
            <SafeAreaView style={styles.container}>
                <ScreenHeader title="Fiş Detayı" />
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            </SafeAreaView>
        );
    }

    if (!receipt) {
        return (
            <SafeAreaView style={styles.container}>
                <ScreenHeader title="Fiş Bulunamadı" />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScreenHeader title="Fiş Detayı" showBackButton={true} />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.formContent}>
                    {/* Receipt Image */}
                    {receipt.image_url && (
                        <TouchableOpacity onPress={() => setPreviewVisible(true)} style={styles.imagePreviewContainer}>
                            <Image source={{ uri: receipt.image_url }} style={styles.imagePreview} />
                            <View style={styles.expandIcon}>
                                <Ionicons name="expand" size={16} color="#fff" />
                            </View>
                        </TouchableOpacity>
                    )}

                    {/* Merchant Name */}
                    <View style={styles.formSection}>
                        <Text style={styles.label}>İşyeri</Text>
                        <TextInput
                            style={styles.input}
                            value={merchantName}
                            onChangeText={setMerchantName}
                            placeholder="İşyeri Adı"
                            placeholderTextColor={colors.textMuted}
                        />
                    </View>

                    <View style={styles.row}>
                        {/* Amount */}
                        <View style={[styles.formSection, { flex: 1, marginRight: 12 }]}>
                            <Text style={styles.label}>Tutar (₺)</Text>
                            <TextInput
                                style={styles.input}
                                value={amount}
                                onChangeText={setAmount}
                                keyboardType="numeric"
                                placeholder="0.00"
                                placeholderTextColor={colors.textMuted}
                            />
                        </View>

                        {/* Date Trigger */}
                        <View style={[styles.formSection, { flex: 1 }]}>
                            <Text style={styles.label}>Tarih</Text>
                            <TouchableOpacity
                                style={styles.dateParamsInput}
                                onPress={() => setShowDatePicker(true)}
                            >
                                <Text style={styles.dateText}>
                                    {date.toLocaleDateString('tr-TR')}
                                </Text>
                                <Ionicons name="calendar-outline" size={20} color={colors.textSecondary} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Category Selection */}
                    <View style={styles.formSection}>
                        <Text style={styles.label}>Kategori</Text>
                        {isLoadingCategories ? (
                            <ActivityIndicator color={colors.primary} />
                        ) : (
                            <View style={styles.gridContainer}>
                                {categories?.map((cat) => {
                                    const isSelected = selectedCategoryId === cat.id;
                                    return (
                                        <TouchableOpacity
                                            key={cat.id}
                                            style={[
                                                styles.categoryCard,
                                                isSelected && { borderColor: cat.color || colors.primary, backgroundColor: (cat.color || colors.primary) + '15' }
                                            ]}
                                            onPress={() => setSelectedCategoryId(cat.id)}
                                        >
                                            <View style={[
                                                styles.categoryIcon,
                                                isSelected && { backgroundColor: cat.color || colors.primary }
                                            ]}>
                                                <Ionicons
                                                    name={cat.icon as any}
                                                    size={24}
                                                    color={isSelected ? '#fff' : (cat.color || colors.textSecondary)}
                                                />
                                            </View>
                                            <Text style={[
                                                styles.categoryLabel,
                                                isSelected && { color: cat.color || colors.primary }
                                            ]}>
                                                {cat.name}
                                            </Text>
                                            {isSelected && (
                                                <View style={[styles.checkBadge, { backgroundColor: cat.color || colors.primary }]}>
                                                    <Ionicons name="checkmark" size={12} color="#fff" />
                                                </View>
                                            )}
                                        </TouchableOpacity>
                                    );
                                })}
                                {/* Add New Option */}
                                <TouchableOpacity
                                    style={[styles.categoryCard, { borderStyle: 'dashed' }]}
                                    onPress={() => router.push('/categories/manage')}
                                >
                                    <View style={[styles.categoryIcon, { backgroundColor: colors.background }]}>
                                        <Ionicons name="add" size={24} color={colors.primary} />
                                    </View>
                                    <Text style={styles.categoryLabel}>Yeni Ekle</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </View>
                </ScrollView>

                <View style={styles.footer}>
                    <TouchableOpacity
                        style={[styles.saveButton, updateMutation.isPending && { opacity: 0.7 }]}
                        onPress={handleSave}
                        disabled={updateMutation.isPending}
                    >
                        {updateMutation.isPending ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.saveButtonText}>Güncelle</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>

            {/* Date Picker BottomSheet */}
            {Platform.OS === 'ios' && (
                <BottomSheet
                    visible={showDatePicker}
                    onClose={() => setShowDatePicker(false)}
                    title="Tarih Seçin"
                >
                    <View style={{ alignItems: 'center' }}>
                        <DateTimePicker
                            value={date}
                            mode="date"
                            display="spinner"
                            onChange={onDateChange}
                            locale="tr-TR"
                            textColor={colors.text}
                            themeVariant={isDark ? 'dark' : 'light'}
                            style={{ height: 200, width: '100%' }}
                        />
                        <TouchableOpacity
                            onPress={() => setShowDatePicker(false)}
                            style={styles.sheetConfirmButton}
                        >
                            <Text style={styles.sheetConfirmText}>Tamam</Text>
                        </TouchableOpacity>
                    </View>
                </BottomSheet>
            )}

            {/* Android Picker */}
            {showDatePicker && Platform.OS === 'android' && (
                <DateTimePicker
                    value={date}
                    mode="date"
                    display="default"
                    onChange={onDateChange}
                />
            )}

            {/* Image Preview */}
            <Modal visible={previewVisible} transparent={true} animationType="fade">
                <View style={styles.previewModalContainer}>
                    <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
                    <TouchableOpacity
                        style={styles.closePreviewButton}
                        onPress={() => setPreviewVisible(false)}
                    >
                        <Ionicons name="close" size={30} color="#fff" />
                    </TouchableOpacity>
                    {receipt?.image_url && (
                        <Image source={{ uri: receipt.image_url }} style={styles.fullImage} resizeMode="contain" />
                    )}
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const createStyles = (colors: any) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.backgroundSecondary },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    formContent: { padding: 20, paddingBottom: 100 },
    imagePreviewContainer: { height: 200, borderRadius: 16, overflow: 'hidden', marginBottom: 24, position: 'relative', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
    imagePreview: { width: '100%', height: '100%', resizeMode: 'cover' },
    expandIcon: { position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(0,0,0,0.5)', padding: 6, borderRadius: 8 },
    formSection: { marginBottom: 20 },
    row: { flexDirection: 'row' },
    label: { fontSize: 13, fontWeight: '600', color: colors.textSecondary, marginBottom: 8, textTransform: 'uppercase' },
    input: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 14, fontSize: 16, color: colors.text },
    dateParamsInput: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    dateText: { fontSize: 16, color: colors.text },
    gridContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    categoryCard: { width: (width - 40 - 12) / 2, backgroundColor: colors.card, borderRadius: 16, padding: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.border, height: 100, position: 'relative' },
    categoryIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.backgroundSecondary, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
    categoryLabel: { fontSize: 13, fontWeight: '600', color: colors.text, textAlign: 'center' },
    checkBadge: { position: 'absolute', top: 8, right: 8, borderRadius: 8, width: 16, height: 16, justifyContent: 'center', alignItems: 'center' },
    footer: { padding: 20, backgroundColor: colors.backgroundSecondary, borderTopWidth: 1, borderTopColor: colors.border },
    saveButton: { backgroundColor: colors.primary, padding: 16, borderRadius: 16, alignItems: 'center', shadowColor: colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
    saveButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
    sheetConfirmButton: { marginTop: 16, width: '100%', backgroundColor: colors.primary, padding: 14, borderRadius: 12, alignItems: 'center' },
    sheetConfirmText: { color: '#fff', fontSize: 16, fontWeight: '600' },
    previewModalContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', alignItems: 'center' },
    fullImage: { width: '100%', height: '100%' },
    closePreviewButton: { position: 'absolute', top: 60, right: 20, zIndex: 10, padding: 10, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 20 },
});
