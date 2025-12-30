import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useRef } from 'react';
import { Animated, ViewStyle } from 'react-native';

interface AnimatedContentProps {
    children: React.ReactNode;
    style?: ViewStyle | ViewStyle[];
    duration?: number;
    delay?: number;
}

export function AnimatedContent({ children, style, duration = 300, delay = 0 }: AnimatedContentProps) {
    const opacity = useRef(new Animated.Value(0)).current;
    // Optional: Add translation for a slight "slide up" effect
    const translateY = useRef(new Animated.Value(10)).current;

    useFocusEffect(
        useCallback(() => {
            // Reset values instantly
            opacity.setValue(0);
            translateY.setValue(10);

            // Start animation
            Animated.parallel([
                Animated.timing(opacity, {
                    toValue: 1,
                    duration: duration,
                    delay: delay,
                    useNativeDriver: true,
                }),
                Animated.timing(translateY, {
                    toValue: 0,
                    duration: duration,
                    delay: delay,
                    useNativeDriver: true,
                }),
            ]).start();

            return () => {
                // Cleanup if needed
            };
        }, [duration, delay])
    );

    return (
        <Animated.View
            style={[
                {
                    flex: 1,
                    opacity,
                    transform: [{ translateY }]
                },
                style
            ]}
        >
            {children}
        </Animated.View>
    );
}
