'use client';

import { useAuth } from '@/lib/auth/context';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Link from 'next/link';
import { User, Package, Heart, MapPin, Shield, HeadphonesIcon } from 'lucide-react';

function AccountPageContent() {
  const { profile } = useAuth();

  const accountLinks = [
    {
      title: 'Orders',
      description: 'Track and manage your orders',
      icon: Package,
      href: '/account/orders',
      badge: null,
    },
    {
      title: 'Wishlist',
      description: 'Your saved items',
      icon: Heart,
      href: '/account/wishlist',
      badge: null,
    },
    {
      title: 'Addresses',
      description: 'Manage shipping addresses',
      icon: MapPin,
      href: '/account/addresses',
      badge: null,
    },
    {
      title: 'Warranty Claims',
      description: 'View and manage warranty claims',
      icon: Shield,
      href: '/account/warranty',
      badge: null,
    },
    {
      title: 'Support Tickets',
      description: 'Your support requests',
      icon: HeadphonesIcon,
      href: '/account/support',
      badge: null,
    },
    {
      title: 'Profile Settings',
      description: 'Update your account information',
      icon: User,
      href: '/account/settings',
      badge: null,
    },
  ];

  return (
    <div className="container-custom section">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-charcoal mb-2">
            My Account
          </h1>
          <p className="text-gray-600">
            Welcome back, {profile?.full_name || 'Customer'}!
          </p>
        </div>

        {/* Account Overview */}
        <Card className="mb-8" padding="lg">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-charcoal mb-1">
                Account Information
              </h2>
              <p className="text-gray-600">{profile?.email}</p>
              {profile?.phone && (
                <p className="text-gray-600 text-sm">{profile.phone}</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="success">Active</Badge>
              {profile?.role === 'admin' || profile?.role === 'super_admin' ? (
                <Badge variant="info">Admin</Badge>
              ) : null}
            </div>
          </div>
        </Card>

        {/* Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {accountLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              <Card hover padding="lg" className="h-full">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-brand-blue-50 rounded-lg">
                    <link.icon className="w-6 h-6 text-brand-blue" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-charcoal">{link.title}</h3>
                      {link.badge && <Badge variant="info">{link.badge}</Badge>}
                    </div>
                    <p className="text-sm text-gray-600">{link.description}</p>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>

        {/* Recent Activity Placeholder */}
        <Card className="mt-8" padding="lg">
          <h2 className="text-xl font-semibold text-charcoal mb-4">
            Recent Activity
          </h2>
          <div className="text-center py-12 text-gray-500">
            <Package className="w-12 h-12 mx-auto mb-3 text-gray-400" />
            <p>No recent activity</p>
            <p className="text-sm mt-1">Your orders and activities will appear here</p>
            <Link href="/products">
              <Button variant="primary" className="mt-4">
                Start Shopping
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <ProtectedRoute>
      <AccountPageContent />
    </ProtectedRoute>
  );
}
