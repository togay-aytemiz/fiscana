import { useTheme } from '@/hooks/useTheme';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

const { height } = Dimensions.get('window');
const AnimatedBlurView = Animated.createAnimatedComponent(BlurView);

interface BottomSheetProps {
    visible: boolean;
    onClose: () => void;
    title?: string;
    children: React.ReactNode;
    snapPoints?: string[]; // Future proofing
}

export function BottomSheet({ visible, onClose, title, children }: BottomSheetProps) {
    const { colors, isDark } = useTheme();
    const [showModal, setShowModal] = useState(visible);

    // Animations
    // opacity for backdrop and blur
    const fadeAnim = useRef(new Animated.Value(0)).current;
    // translateY for the sheet
    const slideAnim = useRef(new Animated.Value(height)).current;

    useEffect(() => {
        if (visible) {
            setShowModal(true);
            // Wait for modal to mount
            requestAnimationFrame(() => {
                Animated.parallel([
                    Animated.timing(fadeAnim, {
                        toValue: 1,
                        duration: 300,
                        useNativeDriver: true,
                    }),
                    Animated.spring(slideAnim, {
                        toValue: 0,
                        damping: 20,
                        stiffness: 90,
                        useNativeDriver: true,
                    })
                ]).start();
            });
        } else {
            // Animate out
            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 0,
                    duration: 250,
                    useNativeDriver: true,
                }),
                Animated.timing(slideAnim, {
                    toValue: height,
                    duration: 250,
                    useNativeDriver: true,
                })
            ]).start(({ finished }) => {
                if (finished) {
                    setShowModal(false);
                }
            });
        }
    }, [visible]);

    if (!showModal) return null;

    const handleClose = () => {
        // Trigger parent state change, which will trigger useEffect(false) -> animateOut
        onClose();
    };

    const styles = createStyles(colors);

    return (
        <Modal
            transparent
            visible={showModal}
            animationType="none" // We handle animations manually
            onRequestClose={handleClose}
            statusBarTranslucent
        >
            <View style={styles.overlay}>
                {/* Backdrop with Blur */}
                <Pressable style={StyleSheet.absoluteFill} onPress={handleClose}>
                    <AnimatedBlurView
                        intensity={20}
                        tint={isDark ? "dark" : "light"}
                        style={[StyleSheet.absoluteFill, { opacity: fadeAnim }]}
                    />
                    <Animated.View
                        style={[
                            StyleSheet.absoluteFill,
                            {
                                backgroundColor: 'black',
                                opacity: fadeAnim.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [0, 0.2] // Mild dark overlay
                                })
                            }
                        ]}
                    />
                </Pressable>

                {/* Sheet Content */}
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    style={styles.keyboardView}
                    pointerEvents="box-none"
                >
                    <Animated.View
                        style={[
                            styles.sheet,
                            { transform: [{ translateY: slideAnim }] }
                        ]}
                    >
                        {/* Drag Handle */}
                        <View style={styles.dragHandleContainer}>
                            <View style={styles.dragHandle} />
                        </View>

                        {/* Title Header (Optional) */}
                        {title && (
                            <View style={styles.header}>
                                <Text style={styles.title}>{title}</Text>
                                <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                                    <Ionicons name="close-circle" size={30} color={colors.textMuted} />
                                </TouchableOpacity>
                            </View>
                        )}

                        {/* Content */}
                        <View style={styles.content}>
                            {children}
                        </View>

                        {/* Safe Area Spacer for Bottom */}
                        <View style={{ height: Platform.OS === 'ios' ? 20 : 0 }} />
                    </Animated.View>
                </KeyboardAvoidingView>
            </View>
        </Modal>
    );
}

const createStyles = (colors: any) => StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    keyboardView: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    sheet: {
        backgroundColor: colors.card,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingTop: 12,
        paddingHorizontal: 24,
        paddingBottom: 24,
        // Shadows
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 10,
        maxHeight: height * 0.9, // Limit height
    },
    dragHandleContainer: {
        alignItems: 'center',
        paddingVertical: 12,
    },
    dragHandle: {
        width: 40,
        height: 4,
        backgroundColor: colors.border,
        borderRadius: 2,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: colors.text,
    },
    closeButton: {
        padding: 4,
    },
    content: {
        // Content container
    }
});
