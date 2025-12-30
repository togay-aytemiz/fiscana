import { forgotPasswordSchema, loginSchema, signupSchema } from '../validation/auth';

describe('Auth Validation Schemas', () => {
    describe('loginSchema', () => {
        it('should pass with valid email and password', () => {
            const result = loginSchema.safeParse({
                email: 'test@example.com',
                password: 'password123',
            });
            expect(result.success).toBe(true);
        });

        it('should fail with invalid email', () => {
            const result = loginSchema.safeParse({
                email: 'invalid-email',
                password: 'password123',
            });
            expect(result.success).toBe(false);
        });

        it('should fail with short password', () => {
            const result = loginSchema.safeParse({
                email: 'test@example.com',
                password: '12345',
            });
            expect(result.success).toBe(false);
        });

        it('should fail with empty email', () => {
            const result = loginSchema.safeParse({
                email: '',
                password: 'password123',
            });
            expect(result.success).toBe(false);
        });
    });

    describe('signupSchema', () => {
        it('should pass with valid data', () => {
            const result = signupSchema.safeParse({
                fullName: 'John Doe',
                email: 'john@example.com',
                password: 'password123',
                confirmPassword: 'password123',
                acceptTerms: true,
            });
            expect(result.success).toBe(true);
        });

        it('should fail when passwords do not match', () => {
            const result = signupSchema.safeParse({
                fullName: 'John Doe',
                email: 'john@example.com',
                password: 'password123',
                confirmPassword: 'different',
                acceptTerms: true,
            });
            expect(result.success).toBe(false);
        });

        it('should fail when terms not accepted', () => {
            const result = signupSchema.safeParse({
                fullName: 'John Doe',
                email: 'john@example.com',
                password: 'password123',
                confirmPassword: 'password123',
                acceptTerms: false,
            });
            expect(result.success).toBe(false);
        });
    });

    describe('forgotPasswordSchema', () => {
        it('should pass with valid email', () => {
            const result = forgotPasswordSchema.safeParse({
                email: 'test@example.com',
            });
            expect(result.success).toBe(true);
        });

        it('should fail with invalid email', () => {
            const result = forgotPasswordSchema.safeParse({
                email: 'not-an-email',
            });
            expect(result.success).toBe(false);
        });
    });
});
