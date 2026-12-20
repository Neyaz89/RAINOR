/**
 * API Route: POST /api/admin/after-sales/requests/[id]/inspection
 * Admin: Record product inspection results
 */

import { NextRequest, NextResponse } from 'next/server';
import { AdminAfterSalesService } from '@/lib/after-sales/admin-service';
import { checkAdminAccess } from '@/lib/after-sales/admin-middleware';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check admin access
    const adminCheck = await checkAdminAccess();
    
    if (!adminCheck.isAdmin) {
      return NextResponse.json(
        { success: false, error: adminCheck.error },
        { status: 403 }
      );
    }

    // Parse request body
    const body = await request.json();

    // Record inspection
    const result = await AdminAfterSalesService.recordInspection(
      {
        request_id: params.id,
        condition: body.condition,
        inspection_notes: body.inspection_notes,
        approval_status: body.approval_status,
        rejection_reason: body.rejection_reason,
      },
      adminCheck.userId!
    );

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Inspection recorded successfully',
    });
  } catch (error) {
    console.error('Error recording inspection:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
