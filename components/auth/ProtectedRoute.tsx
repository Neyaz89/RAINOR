'use client';

import { ReactNode, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth/context';
import Spinner from '@/components/ui/Spinner';

interface ProtectedRouteProps {
  children: ReactNode;
  requireAdmin?: boolean;
}

export default function ProtectedRoute({ children, requireAdmin = false }: ProtectedRouteProps) {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  const router = useRouter();
  const [timeoutReached, setTimeoutReached] = useState(false);

  // Add a timeout to prevent infinite loading
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (isLoading) {
        console.error('Auth loading timeout - redirecting to login');
        setTimeoutReached(true);
        const currentPath = window.location.pathname;
        if (currentPath.startsWith('/admin')) {
          router.push('/admin/login');
        } else {
          router.push(`/login?redirect=${encodeURIComponent(currentPath)}`);
        }
      }
    }, 5000); // 5 second timeout

    return () => clearTimeout(timeout);
  }, [isLoading, router]);

  useEffect(() => {
    if (!isLoading && !timeoutReached) {
      if (!isAuthenticated) {
        // Redirect to admin login if accessing admin routes
        const currentPath = window.location.pathname;
        if (currentPath.startsWith('/admin')) {
          router.push('/admin/login');
        } else {
          router.push(`/login?redirect=${encodeURIComponent(currentPath)}`);
        }
      } else if (requireAdmin && !isAdmin) {
        router.push('/');
      }
    }
  }, [isAuthenticated, isAdmin, isLoading, requireAdmin, router, timeoutReached]);

  if (isLoading && !timeoutReached) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" label="Loading..." />
      </div>
    );
  }

  if (!isAuthenticated || (requireAdmin && !isAdmin)) {
    return null;
  }

  return <>{children}</>;
}
