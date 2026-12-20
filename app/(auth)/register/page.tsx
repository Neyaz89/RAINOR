'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth/context';
import { useToast } from '@/components/ui/Toast';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';
import Alert from '@/components/ui/Alert';
import { registerSchema } from '@/lib/validations';
import { z } from 'zod';

export default function RegisterPage() {
  const router = useRouter();
  const { signUp } = useAuth();
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});
    setGeneralError('');

    const formData = new FormData(e.currentTarget);
    const data = {
      email: formData.get('email') as string,
      password: formData.get('password') as string,
      full_name: formData.get('full_name') as string,
      phone: formData.get('phone') as string || undefined,
    };

    try {
      // Validate input
      registerSchema.parse(data);

      // Sign up
      const { error } = await signUp(data.email, data.password, data.full_name);

      if (error) {
        setGeneralError(error.message || 'Failed to create account. Please try again.');
        setIsLoading(false);
        return;
      }

      showToast({
        type: 'success',
        message: 'Account created successfully!',
        description: 'Please check your email to verify your account.',
      });

      router.push('/login');
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            fieldErrors[err.path[0] as string] = err.message;
          }
        });
        setErrors(fieldErrors);
      } else {
        setGeneralError('An unexpected error occurred. Please try again.');
      }
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <Card className="w-full max-w-md" padding="lg">
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-charcoal mb-2">Create Account</h1>
          <p className="text-sm sm:text-base text-gray-600">Join RAINOR and enjoy premium products</p>
        </div>

        {generalError && (
          <Alert variant="error" className="mb-6">
            {generalError}
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            id="full_name"
            name="full_name"
            type="text"
            label="Full Name"
            placeholder="John Doe"
            required
            error={errors.full_name}
            disabled={isLoading}
            autoComplete="name"
          />

          <Input
            id="email"
            name="email"
            type="email"
            label="Email Address"
            placeholder="you@example.com"
            required
            error={errors.email}
            disabled={isLoading}
            autoComplete="email"
          />

          <Input
            id="phone"
            name="phone"
            type="tel"
            label="Phone Number (Optional)"
            placeholder="9876543210"
            error={errors.phone}
            disabled={isLoading}
            autoComplete="tel"
            helperText="10-digit Indian mobile number"
          />

          <Input
            id="password"
            name="password"
            type="password"
            label="Password"
            placeholder="Create a strong password"
            required
            error={errors.password}
            disabled={isLoading}
            autoComplete="new-password"
            helperText="At least 8 characters with uppercase, lowercase, and numbers"
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={isLoading}
          >
            Create Account
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link
            href="/login"
            className="text-brand-blue hover:text-brand-blue-600 font-medium transition-colors"
          >
            Sign in
          </Link>
        </div>

        <p className="mt-6 text-xs text-center text-gray-500">
          By creating an account, you agree to our{' '}
          <Link href="/legal/terms" className="text-brand-blue hover:underline">
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link href="/legal/privacy" className="text-brand-blue hover:underline">
            Privacy Policy
          </Link>
        </p>
      </Card>
    </div>
  );
}
