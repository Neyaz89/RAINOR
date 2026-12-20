/**
 * RAINOR Refund Processing Service
 * Handles refund calculations and payment gateway integration
 */

import { createClient } from '@/lib/supabase/server';
import type { RefundInitiationInput, Refund, RefundCalculation } from '@/types';
import { updateRequestStatus } from './service';

// =============================================
// REFUND CALCULATION
// =============================================

/**
 * Calculate refund amount for order/items
 */
export async function calculateRefundAmount(
  orderId: string,
  orderItemIds?: string[]
): Promise<RefundCalculation | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .rpc('calculate_refund_amount', {
      p_order_id: orderId,
      p_order_item_ids: orderItemIds || null,
    })
    .single();

  if (error) {
    console.error('Error calculating refund:', error);
    return null;
  }

  return data as RefundCalculation;
}

// =============================================
// REFUND INITIATION
// =============================================

/**
 * Initiate a refund
 */
export async function initiateRefund(
  input: RefundInitiationInput,
  adminId: string
): Promise<{ success: boolean; refundId?: string; error?: string }> {
  const supabase = await createClient();

  // Get request and order details
  const { data: request, error: fetchError } = await supabase
    .from('after_sales_requests')
    .select(`
      *,
      order:orders(*)
    `)
    .eq('id', input.request_id)
    .single();

  if (fetchError || !request) {
    return { success: false, error: 'Request not found' };
  }

  // Check if refund already exists
  const { data: existingRefund } = await supabase
    .from('refunds')
    .select('id')
    .eq('request_id', input.request_id)
    .single();

  if (existingRefund) {
    return { success: false, error: 'Refund already exists for this request' };
  }

  // Validate refund amount doesn't exceed order total
  if (input.refund_amount > (request as any).order.total_amount) {
    return { success: false, error: 'Refund amount exceeds order total' };
  }

  // Generate refund number
  const refundNumber = `REF-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`;

  // Create refund record
  const { data: refund, error: refundError } = await supabase
    .from('refunds')
    .insert({
      refund_number: refundNumber,
      request_id: input.request_id,
      order_id: (request as any).order_id,
      refund_amount: input.refund_amount,
      refund_method: input.refund_method,
      currency: (request as any).order.currency || 'INR',
      original_payment_id: (request as any).order.razorpay_payment_id,
      items_refund: input.items_refund,
      shipping_refund: input.shipping_refund,
      tax_refund: input.tax_refund,
      status: 'pending',
      initiated_by: adminId,
      initiated_at: new Date().toISOString(),
      admin_notes: input.admin_notes || null,
      idempotency_key: `${input.request_id}-refund-${Date.now()}`,
    } as any)
    .select()
    .single();

  if (refundError) {
    console.error('Error creating refund:', refundError);
    return { success: false, error: 'Failed to create refund record' };
  }

  // Update request status
  await updateRequestStatus(input.request_id, 'refund_initiated', {
    changedBy: adminId,
    customerMessage: `Your refund of ₹${input.refund_amount} has been initiated and will be processed shortly.`,
    internalNotes: `Refund initiated: ${refundNumber}`,
  });

  // If COD order, mark refund as requiring manual processing
  if ((request as any).order.payment_method === 'cod') {
    await supabase
      .from('refunds')
      .update({
        status: 'processing',
        processed_at: new Date().toISOString(),
      } as any)
      .eq('id', (refund as any).id);

    return {
      success: true,
      refundId: (refund as any).id,
      error: 'COD_MANUAL_PROCESSING_REQUIRED',
    };
  }

  // For online payments, process through Razorpay
  if ((request as any).order.razorpay_payment_id) {
    const razorpayResult = await processRazorpayRefund(
      (refund as any).id,
      (request as any).order.razorpay_payment_id,
      input.refund_amount,
      (request as any).order.currency || 'INR'
    );

    if (!razorpayResult.success) {
      // Mark refund as failed
      await supabase
        .from('refunds')
        .update({
          status: 'failed',
          failed_at: new Date().toISOString(),
          failure_reason: razorpayResult.error || 'Unknown error',
        } as any)
        .eq('id', (refund as any).id);

      await updateRequestStatus(input.request_id, 'refund_failed', {
        changedBy: adminId,
        customerMessage: 'There was an issue processing your refund. Our team will contact you shortly.',
        internalNotes: `Refund failed: ${razorpayResult.error}`,
      });

      return { success: false, error: razorpayResult.error };
    }
  }

  return { success: true, refundId: (refund as any).id };
}

// =============================================
// RAZORPAY INTEGRATION
// =============================================

/**
 * Process refund through Razorpay
 */
async function processRazorpayRefund(
  refundId: string,
  paymentId: string,
  amount: number,
  currency: string
): Promise<{ success: boolean; razorpayRefundId?: string; error?: string }> {
  const supabase = await createClient();

  try {
    // Call Razorpay API
    const response = await fetch(`https://api.razorpay.com/v1/payments/${paymentId}/refund`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${Buffer.from(
          `${process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
        ).toString('base64')}`,
      },
      body: JSON.stringify({
        amount: Math.round(amount * 100), // Convert to paise
        speed: 'normal', // or 'optimum'
        notes: {
          refund_id: refundId,
          reason: 'Customer request',
        },
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('Razorpay refund error:', error);
      return { success: false, error: (error as any).error?.description || 'Refund failed' };
    }

    const razorpayRefund = await response.json();

    // Update refund record with Razorpay details
    await supabase
      .from('refunds')
      .update({
        razorpay_refund_id: (razorpayRefund as any).id,
        refund_transaction_id: (razorpayRefund as any).id,
        status: 'processing',
        processed_at: new Date().toISOString(),
      } as any)
      .eq('id', refundId);

    return { success: true, razorpayRefundId: (razorpayRefund as any).id };
  } catch (error) {
    console.error('Error processing Razorpay refund:', error);
    return { success: false, error: 'Network error processing refund' };
  }
}

/**
 * Check refund status from Razorpay
 */
export async function checkRazorpayRefundStatus(
  razorpayRefundId: string
): Promise<{ status: string; error?: string }> {
  try {
    const response = await fetch(`https://api.razorpay.com/v1/refunds/${razorpayRefundId}`, {
      headers: {
        Authorization: `Basic ${Buffer.from(
          `${process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
        ).toString('base64')}`,
      },
    });

    if (!response.ok) {
      return { status: 'unknown', error: 'Failed to fetch refund status' };
    }

    const refund = await response.json();
    return { status: (refund as any).status };
  } catch (error) {
    console.error('Error checking refund status:', error);
    return { status: 'unknown', error: 'Network error' };
  }
}

/**
 * Handle Razorpay refund webhook
 */
export async function handleRefundWebhook(
  webhookData: any
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  // Verify webhook signature
  const isValid = verifyRazorpayWebhook(
    JSON.stringify(webhookData),
    webhookData.signature
  );

  if (!isValid) {
    return { success: false, error: 'Invalid webhook signature' };
  }

  const event = webhookData.event;
  const refundData = webhookData.payload?.refund?.entity;

  if (!refundData) {
    return { success: false, error: 'Invalid webhook payload' };
  }

  // Find refund record
  const { data: refund, error: fetchError } = await supabase
    .from('refunds')
    .select('*, request:after_sales_requests(*)')
    .eq('razorpay_refund_id', refundData.id)
    .single();

  if (fetchError || !refund) {
    console.error('Refund not found for webhook:', refundData.id);
    return { success: false, error: 'Refund not found' };
  }

  // Handle different webhook events
  if (event === 'refund.processed') {
    // Refund successfully processed
    await supabase
      .from('refunds')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
      } as any)
      .eq('id', (refund as any).id);

    // Update request status
    await updateRequestStatus((refund as any).request.id, 'refund_completed', {
      customerMessage: `Your refund of ₹${(refund as any).refund_amount} has been successfully processed.`,
    });

    // Update order payment status
    await supabase
      .from('orders')
      .update({ payment_status: 'refunded' } as any)
      .eq('id', (refund as any).order_id);

    // Mark request as completed
    await updateRequestStatus((refund as any).request.id, 'completed', {
      customerMessage: 'Your request has been completed successfully.',
    });
  } else if (event === 'refund.failed') {
    // Refund failed
    await supabase
      .from('refunds')
      .update({
        status: 'failed',
        failed_at: new Date().toISOString(),
        failure_reason: refundData.error_reason || 'Unknown error',
      } as any)
      .eq('id', (refund as any).id);

    // Update request status
    await updateRequestStatus((refund as any).request.id, 'refund_failed', {
      customerMessage:
        'There was an issue processing your refund. Our team will contact you shortly.',
      internalNotes: `Razorpay error: ${refundData.error_reason}`,
    });
  }

  return { success: true };
}

/**
 * Verify Razorpay webhook signature
 */
function verifyRazorpayWebhook(payload: string, signature: string): boolean {
  const crypto = require('crypto');
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!secret) {
    console.error('Razorpay webhook secret not configured');
    return false;
  }

  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');

  return expectedSignature === signature;
}

// =============================================
// MANUAL COD REFUND PROCESSING
// =============================================

/**
 * Mark COD refund as completed manually
 */
export async function completeCODRefund(
  refundId: string,
  adminId: string,
  transactionDetails: {
    method: string; // 'bank_transfer', 'upi', 'cash', etc.
    reference: string;
    notes?: string;
  }
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  // Get refund details
  const { data: refund, error: fetchError } = await supabase
    .from('refunds')
    .select('*, request:after_sales_requests(*)')
    .eq('id', refundId)
    .single();

  if (fetchError || !refund) {
    return { success: false, error: 'Refund not found' };
  }

  // Update refund record
  const { error: updateError } = await supabase
    .from('refunds')
    .update({
      status: 'completed',
      completed_at: new Date().toISOString(),
      refund_transaction_id: transactionDetails.reference,
      admin_notes: `Manual COD refund via ${transactionDetails.method}. Reference: ${transactionDetails.reference}. ${transactionDetails.notes || ''}`,
    } as any)
    .eq('id', refundId);

  if (updateError) {
    return { success: false, error: 'Failed to update refund' };
  }

  // Update request status
  await updateRequestStatus((refund as any).request.id, 'refund_completed', {
    changedBy: adminId,
    customerMessage: `Your refund of ₹${(refund as any).refund_amount} has been processed via ${transactionDetails.method}.`,
    internalNotes: `Manual COD refund completed by admin ${adminId}`,
  });

  // Mark request as completed
  await updateRequestStatus((refund as any).request.id, 'completed', {
    changedBy: adminId,
    customerMessage: 'Your request has been completed successfully.',
  });

  return { success: true };
}

/**
 * Retry failed refund
 */
export async function retryFailedRefund(
  refundId: string,
  adminId: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  // Get refund details
  const { data: refund, error: fetchError } = await supabase
    .from('refunds')
    .select('*')
    .eq('id', refundId)
    .single();

  if (fetchError || !refund || (refund as any).status !== 'failed') {
    return { success: false, error: 'Refund not found or not in failed status' };
  }

  // Reset refund status
  await supabase
    .from('refunds')
    .update({
      status: 'pending',
      failed_at: null,
      failure_reason: null,
    } as any)
    .eq('id', refundId);

  // Retry Razorpay refund if online payment
  if ((refund as any).original_payment_id) {
    const result = await processRazorpayRefund(
      refundId,
      (refund as any).original_payment_id,
      (refund as any).refund_amount,
      (refund as any).currency
    );

    if (!result.success) {
      await supabase
        .from('refunds')
        .update({
          status: 'failed',
          failed_at: new Date().toISOString(),
          failure_reason: result.error,
        } as any)
        .eq('id', refundId);

      return { success: false, error: result.error };
    }
  }

  return { success: true };
}

// Export all refund functions
export const RefundService = {
  calculateRefundAmount,
  initiateRefund,
  checkRazorpayRefundStatus,
  handleRefundWebhook,
  completeCODRefund,
  retryFailedRefund,
};
