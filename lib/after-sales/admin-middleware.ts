/**
 * Admin Authentication Middleware Helper
 * Centralized admin role checking
 */

import { createClient } from '@/lib/supabase/server';

export interface AdminCheckResult {
  isAdmin: boolean;
  userId?: string;
  error?: string;
}

/**
 * Check if the current user is an admin
 */
export async function checkAdminAccess(): Promise<AdminCheckResult> {
  const supabase = await createClient();

  // Check authentication
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { isAdmin: false, error: 'Unauthorized' };
  }

  // Get user profile
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('email')
    .eq('id', user.id)
    .single();

  if (profileError || !profile) {
    return { isAdmin: false, error: 'Profile not found' };
  }

  // Check admin emails from environment variable
  const adminEmails = process.env.ADMIN_EMAILS?.split(',').map((e) => e.trim()) || [];

  if (!adminEmails.includes(profile.email)) {
    return { isAdmin: false, error: 'Admin access required' };
  }

  return { isAdmin: true, userId: user.id };
}

/**
 * Response helper for unauthorized access
 */
export function unauthorizedResponse(message: string = 'Unauthorized') {
  return Response.json(
    { success: false, error: message },
    { status: 403 }
  );
}

/**
 * Middleware wrapper for admin-only routes
 */
export async function withAdminAuth<T>(
  handler: (userId: string) => Promise<T>
): Promise<T | Response> {
  const adminCheck = await checkAdminAccess();

  if (!adminCheck.isAdmin) {
    return unauthorizedResponse(adminCheck.error);
  }

  return handler(adminCheck.userId!);
}
