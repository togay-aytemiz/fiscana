import { useAuthStore } from '@/stores/authStore';
import { useEffect } from 'react';

/**
 * Custom hook for authentication
 * Provides access to auth state and actions
 */
export const useAuth = () => {
    const {
        session,
        user,
        isLoading,
        isInitialized,
        error,
        initialize,
        signUp,
        signIn,
        signOut,
        resetPassword,
        clearError,
    } = useAuthStore();

    // Initialize auth on first mount
    useEffect(() => {
        if (!isInitialized) {
            initialize();
        }
    }, [isInitialized, initialize]);

    return {
        // State
        session,
        user,
        isLoading,
        isInitialized,
        isAuthenticated: !!session,
        error,

        // Actions
        signUp,
        signIn,
        signOut,
        resetPassword,
        clearError,
    };
};

export default useAuth;
