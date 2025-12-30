import { z } from 'zod';

/**
 * Login form validation schema
 */
export const loginSchema = z.object({
    email: z
        .string()
        .min(1, 'E-posta adresi gereklidir')
        .email('Geçerli bir e-posta adresi giriniz'),
    password: z
        .string()
        .min(1, 'Şifre gereklidir')
        .min(6, 'Şifre en az 6 karakter olmalıdır'),
});

export type LoginFormData = z.infer<typeof loginSchema>;

/**
 * Signup form validation schema
 */
export const signupSchema = z
    .object({
        fullName: z
            .string()
            .min(1, 'Ad Soyad gereklidir')
            .min(2, 'Ad Soyad en az 2 karakter olmalıdır')
            .max(100, 'Ad Soyad en fazla 100 karakter olabilir'),
        email: z
            .string()
            .min(1, 'E-posta adresi gereklidir')
            .email('Geçerli bir e-posta adresi giriniz'),
        password: z
            .string()
            .min(1, 'Şifre gereklidir')
            .min(6, 'Şifre en az 6 karakter olmalıdır')
            .max(72, 'Şifre en fazla 72 karakter olabilir'),
        confirmPassword: z.string().min(1, 'Şifre tekrarı gereklidir'),
        acceptTerms: z.boolean().refine((val) => val === true, {
            message: 'Kullanım koşullarını kabul etmelisiniz',
        }),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: 'Şifreler eşleşmiyor',
        path: ['confirmPassword'],
    });

export type SignupFormData = z.infer<typeof signupSchema>;

/**
 * Forgot password form validation schema
 */
export const forgotPasswordSchema = z.object({
    email: z
        .string()
        .min(1, 'E-posta adresi gereklidir')
        .email('Geçerli bir e-posta adresi giriniz'),
});

export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

/**
 * Reset password form validation schema
 */
export const resetPasswordSchema = z
    .object({
        password: z
            .string()
            .min(1, 'Şifre gereklidir')
            .min(6, 'Şifre en az 6 karakter olmalıdır')
            .max(72, 'Şifre en fazla 72 karakter olabilir'),
        confirmPassword: z.string().min(1, 'Şifre tekrarı gereklidir'),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: 'Şifreler eşleşmiyor',
        path: ['confirmPassword'],
    });

export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
