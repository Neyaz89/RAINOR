/**
 * API Route: POST /api/admin/after-sales/requests/[id]/review
 * Admin: Approve or reject a request
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { AdminAfterSalesService } from '@/lib/after-sales/admin-service';
import { adminReviewSchema } from '@/lib/validations';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient();

    // Check admin authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // TODO: Check if user is admin
    // This should check against your admin role system
    const { data: profile } = await supabase
      .from('profiles')
      .select('email')
      .eq('id', user.id)
      .single();

    // Temporary admin check - replace with proper role system
    const adminEmails = process.env.ADMIN_EMAILS?.split(',') || [];
    if (!profile || !adminEmails.includes(profile.email)) {
      return NextResponse.json(
        { success: false, error: 'Admin access required' },
        { status: 403 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validation = adminReviewSchema.safeParse({
      ...body,
      request_id: params.id,
    });

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid request data',
          details: validation.error.errors,
        },
        { status: 400 }
      );
    }

    const input = validation.data;

    // Process approval or rejection
    let result;
    if (input.action === 'approve') {
      result = await AdminAfterSalesService.approveRequest(input, user.id);
    } else {
      result = await AdminAfterSalesService.rejectRequest(
        params.id,
        user.id,
        input.internal_notes || 'Request rejected',
        input.resolution_notes
      );
    }

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Request ${input.action}d successfully`,
    });
  } catch (error) {
    console.error('Error reviewing request:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
