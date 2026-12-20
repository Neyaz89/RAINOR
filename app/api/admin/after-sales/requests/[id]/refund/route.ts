/**
 * API Route: POST /api/admin/after-sales/requests/[id]/refund
 * Admin: Initiate refund for a request
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { RefundService } from '@/lib/after-sales/refund-service';
import { refundInitiationSchema } from '@/lib/validations';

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

    // Check admin role
    const { data: profile } = await supabase
      .from('profiles')
      .select('email')
      .eq('id', user.id)
      .single();

    const adminEmails = process.env.ADMIN_EMAILS?.split(',') || [];
    if (!profile || !adminEmails.includes(profile.email)) {
      return NextResponse.json(
        { success: false, error: 'Admin access required' },
        { status: 403 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validation = refundInitiationSchema.safeParse({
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

    // Initiate refund
    const result = await RefundService.initiateRefund(input, user.id);

    if (!result.success) {
      // Check if COD manual processing required
      if (result.error === 'COD_MANUAL_PROCESSING_REQUIRED') {
        return NextResponse.json({
          success: true,
          message: 'COD refund created - manual processing required',
          refundId: result.refundId,
          requiresManualProcessing: true,
        });
      }

      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Refund initiated successfully',
      refundId: result.refundId,
    });
  } catch (error) {
    console.error('Error initiating refund:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
