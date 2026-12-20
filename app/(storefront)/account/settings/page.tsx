'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Spinner from '@/components/ui/Spinner';
import { useAuth } from '@/lib/auth/context';
import { useToast } from '@/components/ui/Toast';
import { createClient } from '@/lib/supabase/client';
import { User, Mail, Phone, Lock, Trash2 } from 'lucide-react';

function SettingsPageContent() {
  const { user, profile, refreshProfile } = useAuth();
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const supabase = createClient();

  const [profileData, setProfileData] = useState({
    full_name: '',
    phone: '',
  });

  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });

  useEffect(() => {
    if (profile) {
      setProfileData({
        full_name: profile.full_name || '',
        phone: profile.phone || '',
      });
    }
  }, [profile]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: profileData.full_name,
          phone: profileData.phone,
        })
        .eq('id', user!.id);

      if (error) throw error;

      await refreshProfile();

      showToast({
        type: 'success',
        message: 'Profile updated successfully',
      });
    } catch (error) {
      showToast({
        type: 'error',
        message: 'Failed to update profile',
        description: (error as Error).message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (passwordData.new_password !== passwordData.confirm_password) {
      showToast({
        type: 'error',
        message: 'Passwords do not match',
        description: 'Please make sure both passwords are the same.',
      });
      return;
    }

    if (passwordData.new_password.length < 8) {
      showToast({
        type: 'error',
        message: 'Password too short',
        description: 'Password must be at least 8 characters long.',
      });
      return;
    }

    setIsUpdatingPassword(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: passwordData.new_password,
      });

      if (error) throw error;

      setPasswordData({
        current_password: '',
        new_password: '',
        confirm_password: '',
      });

      showToast({
        type: 'success',
        message: 'Password updated successfully',
      });
    } catch (error) {
      showToast({
        type: 'error',
        message: 'Failed to update password',
        description: (error as Error).message,
      });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmed = confirm(
      'Are you absolutely sure you want to delete your account? This action cannot be undone and all your data will be permanently deleted.'
    );

    if (!confirmed) return;

    const doubleConfirm = confirm(
      'This is your final warning. Click OK to permanently delete your account and all associated data.'
    );

    if (!doubleConfirm) return;

    try {
      // Note: Account deletion should be handled by admin or through Supabase Auth API
      showToast({
        type: 'info',
        message: 'Account deletion requested',
        description: 'Please contact support to complete account deletion.',
      });
    } catch (error) {
      showToast({
        type: 'error',
        message: 'Failed to delete account',
        description: (error as Error).message,
      });
    }
  };

  if (!profile) {
    return (
      <div className="container-custom section">
        <div className="flex items-center justify-center min-h-[400px]">
          <Spinner size="lg" label="Loading settings..." />
        </div>
      </div>
    );
  }

  return (
    <div className="container-custom section">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-charcoal mb-2">
            Account Settings
          </h1>
          <p className="text-gray-600">
            Manage your account information and preferences
          </p>
        </div>

        <div className="space-y-6">
          {/* Profile Information */}
          <Card padding="lg">
            <h2 className="text-xl font-semibold text-charcoal mb-6 flex items-center gap-2">
              <User className="w-5 h-5 text-brand-blue" />
              Profile Information
            </h2>
            <form onSubmit={handleUpdateProfile} className="space-y-6">
              <Input
                label="Full Name"
                value={profileData.full_name}
                onChange={(e) =>
                  setProfileData({ ...profileData, full_name: e.target.value })
                }
                placeholder="Enter your full name"
                required
              />
              <Input
                label="Phone Number"
                type="tel"
                value={profileData.phone}
                onChange={(e) =>
                  setProfileData({ ...profileData, phone: e.target.value })
                }
                placeholder="10-digit mobile number"
                required
              />
              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  isLoading={isLoading}
                  disabled={isLoading}
                >
                  Update Profile
                </Button>
              </div>
            </form>
          </Card>

          {/* Email Address */}
          <Card padding="lg">
            <h2 className="text-xl font-semibold text-charcoal mb-6 flex items-center gap-2">
              <Mail className="w-5 h-5 text-brand-blue" />
              Email Address
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Current Email
                </label>
                <div className="p-3 bg-gray-50 rounded-lg text-gray-700">
                  {profile.email}
                </div>
              </div>
              <p className="text-sm text-gray-600">
                To change your email address, please contact support.
              </p>
            </div>
          </Card>

          {/* Change Password */}
          <Card padding="lg">
            <h2 className="text-xl font-semibold text-charcoal mb-6 flex items-center gap-2">
              <Lock className="w-5 h-5 text-brand-blue" />
              Change Password
            </h2>
            <form onSubmit={handleUpdatePassword} className="space-y-6">
              <Input
                label="New Password"
                type="password"
                value={passwordData.new_password}
                onChange={(e) =>
                  setPasswordData({ ...passwordData, new_password: e.target.value })
                }
                placeholder="Enter new password (min 8 characters)"
                required
              />
              <Input
                label="Confirm New Password"
                type="password"
                value={passwordData.confirm_password}
                onChange={(e) =>
                  setPasswordData({ ...passwordData, confirm_password: e.target.value })
                }
                placeholder="Confirm new password"
                required
              />
              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  isLoading={isUpdatingPassword}
                  disabled={isUpdatingPassword}
                >
                  Update Password
                </Button>
              </div>
            </form>
          </Card>

          {/* Delete Account */}
          <Card padding="lg" className="border-red-200">
            <h2 className="text-xl font-semibold text-red-600 mb-4 flex items-center gap-2">
              <Trash2 className="w-5 h-5" />
              Delete Account
            </h2>
            <p className="text-gray-600 mb-6">
              Once you delete your account, there is no going back. Please be certain. All
              your data including orders, addresses, and wishlist will be permanently deleted.
            </p>
            <Button
              variant="outline"
              onClick={handleDeleteAccount}
              className="border-red-300 text-red-600 hover:bg-red-50"
            >
              Delete My Account
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <ProtectedRoute>
      <SettingsPageContent />
    </ProtectedRoute>
  );
}
