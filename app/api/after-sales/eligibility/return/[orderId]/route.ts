/**
 * API Route: GET /api/after-sales/eligibility/return/[orderId]
 * Check return eligibility for order
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { AfterSalesService } from '@/lib/after-sales/service';

export async function GET(
  request: NextRequest,
  { params }: { params: { orderId: string } }
) {
  try {
    const supabase = await createClient();

    // Check authentication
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

    const orderId = params.orderId;
    const { searchParams } = new URL(request.url);
    const itemId = searchParams.get('itemId') || undefined;

    // Verify order belongs to user
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('id, user_id')
      .eq('id', orderId)
      .single();

    if (orderError || !order || order.user_id !== user.id) {
      return NextResponse.json(
        { success: false, error: 'Order not found or unauthorized' },
        { status: 404 }
      );
    }

    // Check eligibility
    const eligibility = await AfterSalesService.checkReturnEligibility(
      orderId,
      itemId
    );

    return NextResponse.json({
      success: true,
      data: eligibility,
    });
  } catch (error) {
    console.error('Error checking return eligibility:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
