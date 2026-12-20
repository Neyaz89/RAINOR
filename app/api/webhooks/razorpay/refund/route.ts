/**
 * API Route: POST /api/webhooks/razorpay/refund
 * Handle Razorpay refund webhooks
 */

import { NextRequest, NextResponse } from 'next/server';
import { RefundService } from '@/lib/after-sales/refund-service';

export async function POST(request: NextRequest) {
  try {
    // Get raw body for signature verification
    const body = await request.text();
    const signature = request.headers.get('x-razorpay-signature') || '';

    if (!signature) {
      return NextResponse.json(
        { success: false, error: 'Missing signature' },
        { status: 400 }
      );
    }

    // Parse webhook data
    const webhookData = JSON.parse(body);

    // Add signature for verification
    webhookData.signature = signature;

    // Handle webhook
    const result = await RefundService.handleRefundWebhook(webhookData);

    if (!result.success) {
      console.error('Webhook processing failed:', result.error);
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error processing webhook:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
