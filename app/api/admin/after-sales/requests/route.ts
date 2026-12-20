/**
 * API Route: GET /api/admin/after-sales/requests
 * Get all after-sales requests for admin (with filters and pagination)
 */

import { NextRequest, NextResponse } from 'next/server';
import { AfterSalesService } from '@/lib/after-sales/service';
import { checkAdminAccess } from '@/lib/after-sales/admin-middleware';

export async function GET(request: NextRequest) {
  try {
    // Check admin access
    const adminCheck = await checkAdminAccess();

    if (!adminCheck.isAdmin) {
      return NextResponse.json(
        { success: false, error: adminCheck.error },
        { status: 403 }
      );
    }

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || undefined;
    const status = searchParams.get('status') || undefined;
    const page = searchParams.get('page')
      ? parseInt(searchParams.get('page')!)
      : 1;
    const per_page = searchParams.get('per_page')
      ? parseInt(searchParams.get('per_page')!)
      : 20;

    // Get all requests
    const result = await AfterSalesService.getAllRequests({
      type,
      status,
      page,
      per_page,
    });

    return NextResponse.json({
      success: true,
      data: result.data,
      pagination: {
        page,
        per_page,
        total: result.total,
        total_pages: Math.ceil(result.total / per_page),
      },
    });
  } catch (error) {
    console.error('Error fetching admin requests:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
