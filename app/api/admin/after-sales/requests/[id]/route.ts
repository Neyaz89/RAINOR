/**
 * API Route: GET /api/admin/after-sales/requests/[id]
 * Admin: Get single request details
 */

import { NextRequest, NextResponse } from 'next/server';
import { AfterSalesService } from '@/lib/after-sales/service';
import { checkAdminAccess } from '@/lib/after-sales/admin-middleware';

export async function GET(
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

    // Get request details
    const requestData = await AfterSalesService.getRequestById(params.id);

    if (!requestData) {
      return NextResponse.json(
        { success: false, error: 'Request not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: requestData,
    });
  } catch (error) {
    console.error('Error fetching request:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
