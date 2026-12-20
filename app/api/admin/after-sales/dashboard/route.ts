/**
 * API Route: GET /api/admin/after-sales/dashboard
 * Get dashboard statistics for admin
 */

import { NextRequest, NextResponse } from 'next/server';
import { AdminAfterSalesService } from '@/lib/after-sales/admin-service';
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

    // Get dashboard stats
    const stats = await AdminAfterSalesService.getDashboardStats();

    return NextResponse.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
