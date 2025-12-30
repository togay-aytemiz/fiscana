import { useThemeContext } from '@/theme';

/**
 * Custom hook for accessing theme colors
 * @returns Theme colors and isDark flag
 */
export function useTheme() {
    return useThemeContext();
}

export default useTheme;
