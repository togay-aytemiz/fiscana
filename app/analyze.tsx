import { BottomSheet } from '@/components/BottomSheet';
import { useCategories } from '@/hooks/queries/useCategories'; // New Hook
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useQueryClient } from '@tanstack/react-query';
import { BlurView } from 'expo-blur';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Animated,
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

const { width, height } = Dimensions.get('window');

export default function AnalyzeScreen() {
    const { imageUri } = useLocalSearchParams<{ imageUri: string }>();
    const router = useRouter();
    const { colors, isDark } = useTheme();
    const { user } = useAuth();
    const queryClient = useQueryClient();

    // Data
    const { data: categories, isLoading: isLoadingCategories } = useCategories();

    // State
    const [status, setStatus] = useState<'scanning' | 'review'>('scanning');
    const [scanText, setScanText] = useState('Fiş taranıyor...');

    const [merchantName, setMerchantName] = useState('');
    const [amount, setAmount] = useState('');
    const [date, setDate] = useState(new Date());
    const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
    const [isSaving, setIsSaving] = useState(false);

    const [previewVisible, setPreviewVisible] = useState(false);
    const [showSuccessToast, setShowSuccessToast] = useState(false);
    const [showDatePicker, setShowDatePicker] = useState(false);

    // Animations (Only Scan & Toast left)
    const scanLineTop = useRef(new Animated.Value(0)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (!imageUri) {
            router.back();
            return;
        }

        startScanAnimation();

        const t1 = setTimeout(() => setScanText('İşyeri algılanıyor...'), 1000);
        const t2 = setTimeout(() => setScanText('Tutar okunuyor...'), 2000);
        const t3 = setTimeout(() => {
            setMerchantName('Migros Ticaret A.Ş.');
            setAmount('345.50');
            // Select first category as default if available
            if (categories && categories.length > 0) {
                setSelectedCategoryId(categories[0].id);
            }
            setStatus('review');
        }, 3000);

        return () => {
            clearTimeout(t1);
            clearTimeout(t2);
            clearTimeout(t3);
        };
    }, [categories]); // Dependency on categories to set default

    const startScanAnimation = () => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(scanLineTop, {
                    toValue: height * 0.6,
                    duration: 1500,
                    useNativeDriver: false,
                }),
                Animated.timing(scanLineTop, {
                    toValue: 0,
                    duration: 1500,
                    useNativeDriver: false,
                }),
            ])
        ).start();
    };

    const handleSave = async () => {
        if (!user) return;
        setIsSaving(true);
        try {
            if (!amount) {
                alert('Lütfen tutar giriniz');
                setIsSaving(false);
                return;
            }

            // UX Delay
            await new Promise(resolve => setTimeout(resolve, 500));

            // Find category Name for text fallback
            const selectedCat = categories?.find(c => c.id === selectedCategoryId);
            const categoryName = selectedCat ? selectedCat.name : 'Diğer';

            const { error } = await supabase
                .from('receipts')
                .insert({
                    user_id: user.id,
                    merchant_name: merchantName,
                    total_amount: parseFloat(amount) || 0,
                    receipt_date: date.toISOString().split('T')[0],
                    category_id: selectedCategoryId || null, // UUID Link
                    category: categoryName, // Text Fallback
                    status: 'processed',
                    image_url: imageUri,
                    image_path: imageUri,
                });

            if (error) throw error;

            await queryClient.invalidateQueries({ queryKey: ['receipts'] });

            showToast();

            setTimeout(() => {
                router.replace('/(tabs)/receipts');
            }, 1500);
        } catch (e) {
            console.error(e);
            alert('Kaydetme hatası: ' + (e as Error).message);
            setIsSaving(false);
        }
    };

    const showToast = () => {
        setShowSuccessToast(true);
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
        }).start();
    };

    const styles = createStyles(colors);

    const onDateChange = (event: any, selectedDate?: Date) => {
        const currentDate = selectedDate || date;
        if (Platform.OS === 'android') {
            setShowDatePicker(false);
        }
        setDate(currentDate);
    };

    if (status === 'scanning') {
        return (
            <View style={styles.scanContainer}>
                <Image source={{ uri: imageUri }} style={styles.scanImage} resizeMode="cover" />
                <View style={styles.scanOverlay} />
                <Animated.View style={[styles.scanLine, { top: scanLineTop, width: width }]} />

                <View style={styles.scanStatusContainer}>
                    <ActivityIndicator color="#fff" size="small" style={{ marginBottom: 8 }} />
                    <Text style={styles.scanText}>{scanText}</Text>
                </View>

                <TouchableOpacity style={styles.closeScanButton} onPress={() => router.back()}>
                    <Ionicons name="close" size={24} color="#fff" />
                    <Text style={{ color: '#fff', fontWeight: '600', marginLeft: 4 }}>İptal</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
                    <Text style={styles.cancelText}>Vazgeç</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Analiz Sonucu</Text>
                <View style={{ width: 60 }} />
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.formContent}>
                    {/* Thumbnail */}
                    <TouchableOpacity onPress={() => setPreviewVisible(true)} style={styles.imagePreviewContainer}>
                        <Image source={{ uri: imageUri }} style={styles.imagePreview} />
                        <View style={styles.expandIcon}>
                            <Ionicons name="expand" size={16} color="#fff" />
                        </View>
                        <View style={styles.aiBadge}>
                            <Ionicons name="sparkles" size={12} color="#fff" />
                            <Text style={styles.aiBadgeText}>AI Analiz</Text>
                        </View>
                    </TouchableOpacity>

                    {/* Form Fields */}
                    <View style={styles.formSection}>
                        <Text style={styles.label}>İşyeri</Text>
                        <TextInput
                            style={styles.input}
                            value={merchantName}
                            onChangeText={setMerchantName}
                            placeholder="Örn: Migros"
                            placeholderTextColor={colors.textMuted}
                        />
                    </View>

                    <View style={styles.row}>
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

                        {/* Date Picker Trigger */}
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

                    {/* Categories Grid - Dynamic */}
                    <View style={styles.formSection}>
                        <Text style={styles.label}>Kategori</Text>
                        {isLoadingCategories ? (
                            <ActivityIndicator color={colors.primary} style={{ marginTop: 20 }} />
                        ) : (
                            <View style={styles.gridContainer}>
                                {categories?.map((cat) => {
                                    const isSelected = selectedCategoryId === cat.id;
                                    return (
                                        <TouchableOpacity
                                            key={cat.id}
                                            style={[
                                                styles.categoryCard,
                                                isSelected && { borderColor: cat.color || colors.primary, backgroundColor: (cat.color || colors.primary) + '15' } // Custom selected style
                                            ]}
                                            onPress={() => setSelectedCategoryId(cat.id)}
                                        >
                                            <View style={[
                                                styles.categoryIcon,
                                                isSelected && { backgroundColor: cat.color || colors.primary }
                                            ]}>
                                                <Ionicons
                                                    name={cat.icon as any || 'pricetag-outline'}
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
                                {/* Add New Category Button */}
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
                        style={[styles.saveButton, isSaving && { opacity: 0.7 }]}
                        onPress={handleSave}
                        disabled={isSaving}
                    >
                        {isSaving ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.saveButtonText}>Kaydet</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>

            {/* iOS Date Picker via BottomSheet */}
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

            {/* Android Date Picker */}
            {showDatePicker && Platform.OS === 'android' && (
                <DateTimePicker
                    value={date}
                    mode="date"
                    display="default"
                    onChange={onDateChange}
                />
            )}

            <Modal visible={previewVisible} transparent={true} animationType="fade">
                <View style={styles.previewModalContainer}>
                    <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
                    <TouchableOpacity
                        style={styles.closePreviewButton}
                        onPress={() => setPreviewVisible(false)}
                    >
                        <Ionicons name="close" size={30} color="#fff" />
                    </TouchableOpacity>
                    <Image source={{ uri: imageUri }} style={styles.fullImage} resizeMode="contain" />
                </View>
            </Modal>

            {showSuccessToast && (
                <Animated.View style={[styles.toast, { opacity: fadeAnim }]}>
                    <Ionicons name="checkmark-circle" size={24} color="#fff" />
                    <Text style={styles.toastText}>Fiş başarıyla kaydedildi!</Text>
                </Animated.View>
            )}

        </SafeAreaView>
    );
}

const createStyles = (colors: any) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.backgroundSecondary },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: colors.backgroundSecondary },
    headerButton: { width: 60 },
    cancelText: { fontSize: 16, color: colors.textSecondary },
    headerTitle: { fontSize: 17, fontWeight: '600', color: colors.text },
    // Scan styles
    scanContainer: { flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' },
    scanImage: { ...StyleSheet.absoluteFillObject, opacity: 0.6 },
    scanOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.3)' },
    scanLine: { height: 3, backgroundColor: '#00ff00', position: 'absolute', shadowColor: '#00ff00', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 1, shadowRadius: 10, elevation: 10 },
    scanStatusContainer: { position: 'absolute', bottom: 100, alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.8)', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 24 },
    scanText: { color: '#fff', fontSize: 15, fontWeight: '600' },
    closeScanButton: { position: 'absolute', top: 60, right: 20, flexDirection: 'row', alignItems: 'center', padding: 8, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 20, paddingHorizontal: 12 },
    // Form styles
    formContent: { padding: 20, paddingBottom: 100 },
    imagePreviewContainer: { height: 180, borderRadius: 16, overflow: 'hidden', marginBottom: 24, position: 'relative', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
    imagePreview: { width: '100%', height: '100%', resizeMode: 'cover' },
    expandIcon: { position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(0,0,0,0.5)', padding: 6, borderRadius: 8 },
    aiBadge: { position: 'absolute', bottom: 10, left: 10, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.primary, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
    aiBadgeText: { color: '#fff', fontSize: 11, fontWeight: '700', marginLeft: 4 },
    formSection: { marginBottom: 20 },
    row: { flexDirection: 'row' },
    label: { fontSize: 13, fontWeight: '600', color: colors.textSecondary, marginBottom: 8, textTransform: 'uppercase' },
    input: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 14, fontSize: 16, color: colors.text },
    dateParamsInput: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    dateText: { fontSize: 16, color: colors.text },
    // Category
    gridContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    categoryCard: { width: (width - 40 - 12) / 2, backgroundColor: colors.card, borderRadius: 16, padding: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.border, height: 100, position: 'relative' },
    categoryIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.backgroundSecondary, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
    categoryLabel: { fontSize: 13, fontWeight: '600', color: colors.text, textAlign: 'center' },
    checkBadge: { position: 'absolute', top: 8, right: 8, borderRadius: 8, width: 16, height: 16, justifyContent: 'center', alignItems: 'center' },
    // Footer
    footer: { padding: 20, backgroundColor: colors.backgroundSecondary, borderTopWidth: 1, borderTopColor: colors.border },
    saveButton: { backgroundColor: colors.primary, padding: 16, borderRadius: 16, alignItems: 'center', shadowColor: colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
    saveButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
    // Preview Modal
    previewModalContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', alignItems: 'center' },
    fullImage: { width: '100%', height: '100%' },
    closePreviewButton: { position: 'absolute', top: 60, right: 20, zIndex: 10, padding: 10, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 20 },
    // Toast
    toast: { position: 'absolute', bottom: 100, alignSelf: 'center', backgroundColor: colors.success, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 30, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
    toastText: { color: '#fff', fontWeight: '600', marginLeft: 8 },
    // Sheet Button
    sheetConfirmButton: { marginTop: 16, width: '100%', backgroundColor: colors.primary, padding: 14, borderRadius: 12, alignItems: 'center' },
    sheetConfirmText: { color: '#fff', fontSize: 16, fontWeight: '600' }
});
