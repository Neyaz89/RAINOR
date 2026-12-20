'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/components/ui/Toast';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';
import Alert from '@/components/ui/Alert';
import { passwordResetSchema } from '@/lib/validations';
import { z } from 'zod';

export default function ResetPasswordPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState('');
  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});
    setGeneralError('');

    const formData = new FormData(e.currentTarget);
    const data = {
      password: formData.get('password') as string,
      confirm_password: formData.get('confirm_password') as string,
    };

    try {
      // Validate input
      passwordResetSchema.parse(data);

      // Update password
      const { error } = await supabase.auth.updateUser({
        password: data.password,
      });

      if (error) {
        setGeneralError(error.message || 'Failed to reset password. Please try again.');
        setIsLoading(false);
        return;
      }

      showToast({
        type: 'success',
        message: 'Password reset successful!',
        description: 'You can now sign in with your new password.',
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
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-charcoal mb-2">Reset Password</h1>
          <p className="text-gray-600">Enter your new password below</p>
        </div>

        {generalError && (
          <Alert variant="error" className="mb-6">
            {generalError}
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            id="password"
            name="password"
            type="password"
            label="New Password"
            placeholder="Enter new password"
            required
            error={errors.password}
            disabled={isLoading}
            autoComplete="new-password"
            helperText="At least 8 characters with uppercase, lowercase, and numbers"
          />

          <Input
            id="confirm_password"
            name="confirm_password"
            type="password"
            label="Confirm Password"
            placeholder="Confirm new password"
            required
            error={errors.confirm_password}
            disabled={isLoading}
            autoComplete="new-password"
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={isLoading}
          >
            Reset Password
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-600">
          <Link
            href="/login"
            className="text-brand-blue hover:text-brand-blue-600 font-medium transition-colors"
          >
            Back to Sign In
          </Link>
        </div>
      </Card>
    </div>
  );
}
