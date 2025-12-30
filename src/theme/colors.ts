// Light and Dark color palettes for the app

export const lightColors = {
    // Backgrounds
    background: '#ffffff',
    backgroundSecondary: '#f8fafc',
    backgroundTertiary: '#f1f5f9',

    // Text
    text: '#1e293b',
    textSecondary: '#64748b',
    textMuted: '#94a3b8',

    // Primary brand color
    primary: '#0ea5e9',
    primaryLight: '#e0f2fe',

    // Borders & Dividers
    border: '#e2e8f0',
    borderLight: '#f1f5f9',

    // Cards & Surfaces
    card: '#ffffff',
    cardElevated: '#ffffff',

    // Status colors
    error: '#ef4444',
    errorLight: '#fef2f2',
    success: '#22c55e',
    successLight: '#f0fdf4',
    warning: '#f59e0b',
    warningLight: '#fffbeb',

    // Input fields
    inputBackground: '#f8fafc',
    inputBorder: '#e2e8f0',
    placeholder: '#94a3b8',

    // Tab bar
    tabBarBackground: '#ffffff',
    tabBarBorder: '#e2e8f0',
    tabBarActive: '#0ea5e9',
    tabBarInactive: '#94a3b8',

    // Avatar
    avatarBackground: '#0ea5e9',
    avatarText: '#ffffff',
};

export const darkColors = {
    // Backgrounds
    background: '#0f172a',
    backgroundSecondary: '#020617', // Darker to contrast with card (#1e293b)
    backgroundTertiary: '#334155',

    // Text
    text: '#f8fafc',
    textSecondary: '#94a3b8',
    textMuted: '#64748b',

    // Primary brand color
    primary: '#0ea5e9',
    primaryLight: '#0c4a6e',

    // Borders & Dividers
    border: '#334155',
    borderLight: '#475569',

    // Cards & Surfaces
    card: '#1e293b',
    cardElevated: '#334155',

    // Status colors
    error: '#f87171',
    errorLight: '#450a0a',
    success: '#4ade80',
    successLight: '#052e16',
    warning: '#fbbf24',
    warningLight: '#451a03',

    // Input fields
    inputBackground: '#1e293b',
    inputBorder: '#334155',
    placeholder: '#64748b',

    // Tab bar
    tabBarBackground: '#1e293b',
    tabBarBorder: '#334155',
    tabBarActive: '#0ea5e9',
    tabBarInactive: '#64748b',

    // Avatar
    avatarBackground: '#0ea5e9',
    avatarText: '#ffffff',
};

export type ThemeColors = typeof lightColors;
