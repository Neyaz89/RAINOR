'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/components/ui/Toast';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';
import Alert from '@/components/ui/Alert';
import { Shield, Mail } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const supabase = createClient();
  
  const [step, setStep] = useState<'credentials' | 'verify'>('credentials');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');

  const generateVerificationCode = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
  };

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Step 1: Verify credentials
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        setError(authError.message);
        setIsLoading(false);
        return;
      }

      if (!authData.user) {
        setError('Login failed. Please try again.');
        setIsLoading(false);
        return;
      }

      // Step 2: Check if user is admin
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', authData.user.id)
        .single();

      if (profileError) {
        setError('Error verifying admin access.');
        await supabase.auth.signOut();
        setIsLoading(false);
        return;
      }

      if (profile?.role !== 'admin' && profile?.role !== 'super_admin') {
        await supabase.auth.signOut();
        setError('Access denied. Admin privileges required.');
        setIsLoading(false);
        return;
      }

      // Step 3: Generate verification code
      const code = generateVerificationCode();
      setGeneratedCode(code);

      console.log('🔐 Verification Code:', code);
      
      showToast({
        type: 'info',
        message: 'Verification Code Generated',
        description: `Check below for your code (In production, this would be emailed)`,
      });

      // Sign out temporarily until verification is complete
      await supabase.auth.signOut();

      setStep('verify');
      setIsLoading(false);
    } catch (err) {
      setError('An unexpected error occurred.');
      setIsLoading(false);
    }
  };

  const handleVerificationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    if (verificationCode !== generatedCode) {
      setError('Invalid verification code. Please try again.');
      setIsLoading(false);
      return;
    }

    try {
      // Re-authenticate
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        setError('Session expired. Please login again.');
        setStep('credentials');
        setIsLoading(false);
        return;
      }

      showToast({
        type: 'success',
        message: 'Admin Access Granted',
        description: 'Welcome to the admin dashboard!',
      });

      // Redirect to admin dashboard
      window.location.href = '/admin';
    } catch (err) {
      setError('An unexpected error occurred.');
      setIsLoading(false);
    }
  };

  if (step === 'verify') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
        <Card className="w-full max-w-md" padding="lg">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 text-green-600 rounded-full mb-4">
              <Mail className="w-8 h-8" />
            </div>
            <h1 className="text-3xl font-bold text-charcoal mb-2">Verify Your Identity</h1>
            <p className="text-gray-600">Enter the 6-digit verification code</p>
          </div>

          {error && (
            <Alert variant="error" className="mb-6">
              {error}
            </Alert>
          )}

          {/* Demo: Show code */}
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs text-blue-600 font-medium mb-1">🔐 Verification Code:</p>
            <p className="text-2xl font-bold text-blue-900 tracking-widest">{generatedCode}</p>
            <p className="text-xs text-blue-600 mt-1">In production, sent via email</p>
          </div>

          <form onSubmit={handleVerificationSubmit} className="space-y-6">
            <Input
              id="verificationCode"
              name="verificationCode"
              type="text"
              label="Verification Code"
              placeholder="000000"
              required
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              disabled={isLoading}
              maxLength={6}
              className="text-center text-2xl tracking-widest"
            />

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                fullWidth
                onClick={() => setStep('credentials')}
              >
                Back
              </Button>
              <Button
                type="submit"
                variant="primary"
                fullWidth
                isLoading={isLoading}
              >
                Verify & Login
              </Button>
            </div>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <Card className="w-full max-w-md" padding="lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-full mb-4">
            <Shield className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-charcoal mb-2">Admin Login</h1>
          <p className="text-gray-600">Secure access to admin dashboard</p>
        </div>

        {error && (
          <Alert variant="error" className="mb-6">
            {error}
          </Alert>
        )}

        <form onSubmit={handleCredentialsSubmit} className="space-y-6">
          <Input
            id="email"
            name="email"
            type="email"
            label="Admin Email"
            placeholder="admin@rainor.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
            autoComplete="email"
          />

          <Input
            id="password"
            name="password"
            type="password"
            label="Password"
            placeholder="Enter your password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            autoComplete="current-password"
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={isLoading}
          >
            Continue to Verification
          </Button>
        </form>

        <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex items-start gap-2">
            <Shield className="w-5 h-5 text-amber-600 flex-shrink-0" />
            <div className="text-xs text-amber-800">
              <p className="font-medium">Enhanced Security</p>
              <p>Admin login requires two-factor verification.</p>
            </div>
          </div>
        </div>

        <div className="mt-6 text-center text-sm text-gray-600">
          <a href="/" className="text-blue-600 hover:text-blue-700 font-medium">
            ← Back to website
          </a>
        </div>
      </Card>
    </div>
  );
}
