import { supabase } from '@/lib/supabase';
import { AuthError, Session, User } from '@supabase/supabase-js';
import { create } from 'zustand';

interface AuthState {
    // State
    session: Session | null;
    user: User | null;
    isLoading: boolean;
    isInitialized: boolean;
    error: AuthError | null;

    // Actions
    setSession: (session: Session | null) => void;
    setUser: (user: User | null) => void;
    setLoading: (isLoading: boolean) => void;
    setError: (error: AuthError | null) => void;
    initialize: () => Promise<void>;
    signUp: (email: string, password: string, fullName?: string) => Promise<void>;
    signIn: (email: string, password: string) => Promise<void>;
    signOut: () => Promise<void>;
    resetPassword: (email: string) => Promise<void>;
    clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    // Initial state
    session: null,
    user: null,
    isLoading: true,
    isInitialized: false,
    error: null,

    // Setters
    setSession: (session) => set({ session, user: session?.user ?? null }),
    setUser: (user) => set({ user }),
    setLoading: (isLoading) => set({ isLoading }),
    setError: (error) => set({ error }),
    clearError: () => set({ error: null }),

    // Initialize - get current session and set up listener
    initialize: async () => {
        try {
            set({ isLoading: true });

            // Get initial session
            const { data: { session }, error } = await supabase.auth.getSession();

            if (error) {
                console.error('Error getting session:', error);
                set({ error, isLoading: false, isInitialized: true });
                return;
            }

            set({
                session,
                user: session?.user ?? null,
                isLoading: false,
                isInitialized: true,
            });

            // Set up auth state listener
            supabase.auth.onAuthStateChange((_event, session) => {
                set({
                    session,
                    user: session?.user ?? null,
                });
            });
        } catch (error) {
            console.error('Error initializing auth:', error);
            set({ isLoading: false, isInitialized: true });
        }
    },

    // Sign up with email and password
    signUp: async (email, password, fullName) => {
        try {
            set({ isLoading: true, error: null });

            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: fullName,
                    },
                },
            });

            if (error) {
                set({ error, isLoading: false });
                throw error;
            }

            set({
                session: data.session,
                user: data.user,
                isLoading: false,
            });
        } catch (error) {
            set({ isLoading: false });
            throw error;
        }
    },

    // Sign in with email and password
    signIn: async (email, password) => {
        try {
            set({ isLoading: true, error: null });

            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) {
                set({ error, isLoading: false });
                throw error;
            }

            set({
                session: data.session,
                user: data.user,
                isLoading: false,
            });
        } catch (error) {
            set({ isLoading: false });
            throw error;
        }
    },

    // Sign out
    signOut: async () => {
        try {
            set({ isLoading: true, error: null });

            const { error } = await supabase.auth.signOut();

            if (error) {
                set({ error, isLoading: false });
                throw error;
            }

            set({
                session: null,
                user: null,
                isLoading: false,
            });
        } catch (error) {
            set({ isLoading: false });
            throw error;
        }
    },

    // Reset password
    resetPassword: async (email) => {
        try {
            set({ isLoading: true, error: null });

            const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: 'fiscana://reset-password', // Deep link for password reset
            });

            if (error) {
                set({ error, isLoading: false });
                throw error;
            }

            set({ isLoading: false });
        } catch (error) {
            set({ isLoading: false });
            throw error;
        }
    },
}));
