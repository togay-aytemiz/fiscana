import { useTheme } from '@/hooks/useTheme';
import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { CameraType, CameraView, FlashMode, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function CaptureScreen() {
    const { colors } = useTheme();
    const [facing, setFacing] = useState<CameraType>('back');
    const [flash, setFlash] = useState<FlashMode>('off');
    const [permission, requestPermission] = useCameraPermissions();
    const cameraRef = useRef<CameraView>(null);
    const [isCapturing, setIsCapturing] = useState(false);
    const router = useRouter();
    const isFocused = useIsFocused(); // Only render camera if focused

    const styles = createStyles(colors);

    if (!permission) {
        // Camera permissions are still loading.
        return <View />;
    }

    if (!permission.granted) {
        // Camera permissions are not granted yet.
        return (
            <View style={styles.container}>
                <View style={styles.permissionContainer}>
                    <Ionicons name="camera-outline" size={64} color={colors.textSecondary} />
                    <Text style={styles.message}>Kamerayı kullanmak için izniniz gerekiyor</Text>
                    <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
                        <Text style={styles.permissionButtonText}>İzin Ver</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    const toggleCameraFacing = () => {
        setFacing(current => (current === 'back' ? 'front' : 'back'));
    };

    const toggleFlash = () => {
        setFlash(current => (current === 'off' ? 'on' : current === 'on' ? 'auto' : 'off'));
    };

    const takePicture = async () => {
        if (!cameraRef.current || isCapturing) return;
        setIsCapturing(true);
        try {
            const photo = await cameraRef.current.takePictureAsync({
                quality: 0.8,
                skipProcessing: true, // Faster capture
            });

            if (photo) {
                // Navigate to Analyze Screen with photo URI
                router.push({
                    pathname: '/analyze',
                    params: { imageUri: photo.uri }
                });
            }
        } catch (error) {
            console.error('Failed to take picture:', error);
            Alert.alert('Hata', 'Fotoğraf çekilemedi');
        } finally {
            setIsCapturing(false);
        }
    };

    const pickImage = async () => {
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: false, // User will edit in Analyze screen if needed? Actually better to just scan full image
                quality: 0.8,
            });

            if (!result.canceled && result.assets && result.assets.length > 0) {
                router.push({
                    pathname: '/analyze',
                    params: { imageUri: result.assets[0].uri }
                });
            }
        } catch (error) {
            console.error('Failed to pick image:', error);
            Alert.alert('Hata', 'Galeri açılamadı');
        }
    };

    return (
        <View style={styles.container}>
            {isFocused && ( // Only render camera when focused to save resources
                <CameraView
                    style={styles.camera}
                    facing={facing}
                    flash={flash}
                    ref={cameraRef}
                    enableTorch={false} // Use flash logic
                >
                    <View style={styles.controlsContainer}>
                        {/* Top Controls */}
                        <View style={styles.topControls}>
                            <TouchableOpacity onPress={() => router.back()} style={styles.iconButton}>
                                <Ionicons name="close" size={28} color="#fff" />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={toggleFlash} style={styles.iconButton}>
                                <Ionicons
                                    name={flash === 'on' ? 'flash' : flash === 'auto' ? 'flash-outline' : 'flash-off'}
                                    size={28}
                                    color={flash === 'on' ? '#fbbf24' : '#fff'}
                                />
                            </TouchableOpacity>
                        </View>

                        {/* Bottom Controls */}
                        <View style={styles.bottomControls}>
                            <TouchableOpacity style={styles.secondaryButton} onPress={pickImage}>
                                <Ionicons name="images-outline" size={24} color="#fff" />
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.captureButton, isCapturing && { opacity: 0.7 }]}
                                onPress={takePicture}
                                disabled={isCapturing}
                            >
                                <View style={styles.captureInner} />
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.secondaryButton} onPress={toggleCameraFacing}>
                                <Ionicons name="camera-reverse-outline" size={24} color="#fff" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </CameraView>
            )}
            {!isFocused && <View style={{ flex: 1, backgroundColor: 'black' }} />}
        </View>
    );
}

const createStyles = (colors: any) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    message: {
        textAlign: 'center',
        paddingBottom: 10,
        color: colors.textSecondary,
        fontSize: 16,
    },
    permissionContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    permissionButton: {
        marginTop: 20,
        backgroundColor: colors.primary,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
    },
    permissionButtonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 16,
    },
    camera: {
        flex: 1,
    },
    controlsContainer: {
        flex: 1,
        justifyContent: 'space-between',
        padding: 24,
        paddingTop: 60, // Safe area top
    },
    topControls: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    bottomControls: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 32,
    },
    iconButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    secondaryButton: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    captureButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 4,
        borderColor: '#fff',
    },
    captureInner: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#fff',
    },
});
