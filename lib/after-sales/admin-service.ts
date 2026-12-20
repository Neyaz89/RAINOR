/**
 * RAINOR After-Sales Admin Service
 * Administrative functions for managing after-sales requests
 */

import { createClient } from '@/lib/supabase/server';
import type {
  AdminReviewInput,
  PickupScheduleInput,
  InspectionInput,
  RefundInitiationInput,
  RequestStatus,
  AfterSalesRequest,
} from '@/types';
import { updateRequestStatus } from './service';

// =============================================
// REQUEST REVIEW AND APPROVAL
// =============================================

/**
 * Approve a request
 */
export async function approveRequest(
  input: AdminReviewInput,
  adminId: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  // Get request details
  const { data: request, error: fetchError } = await supabase
    .from('after_sales_requests')
    .select('*, order:orders(*)')
    .eq('id', input.request_id)
    .single();

  if (fetchError || !request) {
    return { success: false, error: 'Request not found' };
  }

  // Update request with resolution
  const { error: updateError } = await supabase
    .from('after_sales_requests')
    .update({
      status: 'approved',
      resolution_type: input.resolution_type || null,
      resolution_notes: input.resolution_notes || null,
      admin_notes: input.internal_notes || null,
      reviewed_at: new Date().toISOString(),
    } as any)
    .eq('id', input.request_id);

  if (updateError) {
    console.error('Error approving request:', updateError);
    return { success: false, error: 'Failed to approve request' };
  }

  // Create status history
  await supabase.from('request_status_history').insert({
    request_id: input.request_id,
    from_status: (request as any).status,
    to_status: 'approved',
    changed_by: adminId,
    change_reason: 'Request approved by admin',
    customer_visible_message: input.resolution_notes || 'Your request has been approved.',
    internal_notes: input.internal_notes || null,
  } as any);

  // Handle cancellation approval
  if ((request as any).request_type === 'cancellation') {
    await handleCancellationApproval(request, adminId);
  }

  return { success: true };
}

/**
 * Reject a request
 */
export async function rejectRequest(
  requestId: string,
  adminId: string,
  reason: string,
  customerMessage?: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  // Get current status
  const { data: request, error: fetchError } = await supabase
    .from('after_sales_requests')
    .select('status')
    .eq('id', requestId)
    .single();

  if (fetchError || !request) {
    return { success: false, error: 'Request not found' };
  }

  // Update request
  const { error: updateError } = await supabase
    .from('after_sales_requests')
    .update({
      status: 'rejected',
      resolution_notes: customerMessage || 'Your request has been reviewed and rejected.',
      admin_notes: reason,
      reviewed_at: new Date().toISOString(),
      resolved_at: new Date().toISOString(),
    } as any)
    .eq('id', requestId);

  if (updateError) {
    return { success: false, error: 'Failed to reject request' };
  }

  // Create status history
  await supabase.from('request_status_history').insert({
    request_id: requestId,
    from_status: (request as any).status,
    to_status: 'rejected',
    changed_by: adminId,
    change_reason: reason,
    customer_visible_message: customerMessage || 'Your request has been reviewed and rejected.',
    internal_notes: reason,
  } as any);

  return { success: true };
}

/**
 * Handle cancellation approval - update order and trigger refund if needed
 */
async function handleCancellationApproval(
  request: any,
  adminId: string
): Promise<void> {
  const supabase = await createClient();

  // Update order status
  await supabase
    .from('orders')
    .update({
      status: 'cancelled',
      updated_at: new Date().toISOString(),
    } as any)
    .eq('id', (request as any).order_id);

  // If prepaid, initiate refund automatically
  if ((request as any).order.payment_method !== 'cod' && (request as any).order.payment_status === 'completed') {
    // Calculate full refund
    const { data: refundCalc } = await supabase
      .rpc('calculate_refund_amount', {
        p_order_id: (request as any).order_id,
        p_order_item_ids: null,
      } as any)
      .single();

    if (refundCalc) {
      // Create refund record
      const refundNumber = `REF-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`;
      
      await supabase.from('refunds').insert({
        refund_number: refundNumber,
        request_id: (request as any).id,
        order_id: (request as any).order_id,
        refund_amount: (refundCalc as any).total_refund,
        refund_method: 'original_payment',
        currency: (request as any).order.currency || 'INR',
        original_payment_id: (request as any).order.razorpay_payment_id,
        items_refund: (refundCalc as any).items_refund,
        shipping_refund: (refundCalc as any).shipping_refund,
        tax_refund: (refundCalc as any).tax_refund,
        status: 'pending',
        initiated_by: adminId,
        idempotency_key: `${(request as any).id}-cancellation-refund`,
      } as any);

      // Update request status to refund_initiated
      await updateRequestStatus((request as any).id, 'refund_initiated', {
        changedBy: adminId,
        customerMessage: 'Your cancellation has been approved and refund is being processed.',
      });
    }
  }
}

// =============================================
// PICKUP MANAGEMENT
// =============================================

/**
 * Schedule pickup for return/replacement
 */
export async function schedulePickup(
  input: PickupScheduleInput,
  adminId: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  // Get request and order details
  const { data: request, error: fetchError } = await supabase
    .from('after_sales_requests')
    .select('*, order:orders(*)')
    .eq('id', input.request_id)
    .single();

  if (fetchError || !request) {
    return { success: false, error: 'Request not found' };
  }

  // Create or update pickup details
  const { error: pickupError } = await supabase
    .from('pickup_details')
    .upsert({
      request_id: input.request_id,
      pickup_scheduled_date: input.pickup_scheduled_date,
      pickup_instructions: input.pickup_instructions,
      carrier_name: input.carrier_name || null,
      pickup_tracking_number: input.pickup_tracking_number || null,
      pickup_address: (request as any).order.shipping_address,
      pickup_status: 'scheduled',
    } as any);

  if (pickupError) {
    console.error('Error scheduling pickup:', pickupError);
    return { success: false, error: 'Failed to schedule pickup' };
  }

  // Update request status
  await updateRequestStatus(input.request_id, 'pickup_arranged', {
    changedBy: adminId,
    customerMessage: `Pickup has been scheduled for ${input.pickup_scheduled_date}. ${input.pickup_instructions}`,
    internalNotes: `Pickup scheduled by admin ${adminId}`,
  });

  return { success: true };
}

/**
 * Confirm product received
 */
export async function confirmProductReceived(
  requestId: string,
  adminId: string,
  notes?: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  // Update pickup details
  const { error: pickupError } = await supabase
    .from('pickup_details')
    .update({
      product_received_at: new Date().toISOString(),
      received_by: adminId,
      pickup_status: 'picked_up',
      pickup_completed_at: new Date().toISOString(),
    } as any)
    .eq('request_id', requestId);

  if (pickupError) {
    return { success: false, error: 'Failed to update pickup status' };
  }

  // Update request status
  await updateRequestStatus(requestId, 'product_received', {
    changedBy: adminId,
    customerMessage: 'Your product has been received and will be inspected shortly.',
    internalNotes: notes || 'Product received',
  });

  return { success: true };
}

// =============================================
// INSPECTION MANAGEMENT
// =============================================

/**
 * Record inspection results
 */
export async function recordInspection(
  input: InspectionInput,
  adminId: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  // Get request details
  const { data: request, error: fetchError } = await supabase
    .from('after_sales_requests')
    .select('*, pickup_details(*)')
    .eq('id', input.request_id)
    .single();

  if (fetchError || !request) {
    return { success: false, error: 'Request not found' };
  }

  // Create inspection record
  const { error: inspectionError } = await supabase
    .from('inspection_records')
    .insert({
      request_id: input.request_id,
      pickup_id: (request as any).pickup_details?.[0]?.id || null,
      inspected_by: adminId,
      inspection_date: new Date().toISOString(),
      inspection_result: input.inspection_result,
      condition_notes: input.condition_notes || null,
      damage_found: input.damage_found,
      original_packaging: input.original_packaging || null,
      all_accessories_present: input.all_accessories_present || null,
      inspection_photos: input.inspection_photos || null,
      approved_for_refund: input.approved_for_refund || null,
      approved_for_replacement: input.approved_for_replacement || null,
      restock_approved: input.restock_approved || null,
      restock_location: input.restock_location || null,
    } as any);

  if (inspectionError) {
    console.error('Error recording inspection:', inspectionError);
    return { success: false, error: 'Failed to record inspection' };
  }

  // Update request status
  await updateRequestStatus(input.request_id, 'inspection_completed', {
    changedBy: adminId,
    customerMessage: 'Your product has been inspected. We will process your request accordingly.',
    internalNotes: `Inspection result: ${input.inspection_result}`,
  });

  // Handle restock if approved
  if (input.restock_approved && (request as any).order_item_id) {
    await restockProduct((request as any).order_item_id, input.restock_location || 'main');
  }

  return { success: true };
}

/**
 * Restock returned product
 */
async function restockProduct(
  orderItemId: string,
  location: string
): Promise<void> {
  const supabase = await createClient();

  // Get order item details
  const { data: orderItem } = await supabase
    .from('order_items')
    .select('variant_id, quantity')
    .eq('id', orderItemId)
    .single();

  if (!orderItem || !(orderItem as any).variant_id) return;

  // Update stock
  await supabase.rpc('increment_stock', {
    p_variant_id: (orderItem as any).variant_id,
    p_quantity: (orderItem as any).quantity,
  } as any);
}

// =============================================
// REPLACEMENT MANAGEMENT
// =============================================

/**
 * Approve and initiate replacement
 */
export async function approveReplacement(
  requestId: string,
  adminId: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  // Get request and order item details
  const { data: request, error: fetchError } = await supabase
    .from('after_sales_requests')
    .select(`
      *,
      order:orders(*),
      order_item:order_items(*)
    `)
    .eq('id', requestId)
    .single();

  if (fetchError || !request || !(request as any).order_item) {
    return { success: false, error: 'Request or order item not found' };
  }

  const orderItem = (request as any).order_item;

  // Check stock availability
  if ((orderItem as any).variant_id) {
    const { data: variant } = await supabase
      .from('product_variants')
      .select('stock_quantity, is_available')
      .eq('id', (orderItem as any).variant_id)
      .single();

    if (!variant || !(variant as any).is_available || (variant as any).stock_quantity < (orderItem as any).quantity) {
      return { success: false, error: 'Insufficient stock for replacement' };
    }

    // Reserve stock
    const { error: reserveError } = await supabase.rpc('decrement_stock', {
      p_variant_id: (orderItem as any).variant_id,
      p_quantity: (orderItem as any).quantity,
    } as any);

    if (reserveError) {
      return { success: false, error: 'Failed to reserve stock' };
    }
  }

  // Create replacement order record
  const { error: replacementError } = await supabase
    .from('replacement_orders')
    .insert({
      original_request_id: requestId,
      original_order_id: (request as any).order_id,
      original_order_item_id: (request as any).order_item_id,
      product_id: (orderItem as any).product_id,
      variant_id: (orderItem as any).variant_id || null,
      quantity: (orderItem as any).quantity,
      status: 'approved',
      stock_reserved: true,
      stock_reserved_at: new Date().toISOString(),
      shipping_address: (request as any).order.shipping_address,
    } as any);

  if (replacementError) {
    console.error('Error creating replacement order:', replacementError);
    return { success: false, error: 'Failed to create replacement order' };
  }

  // Update request status
  await updateRequestStatus(requestId, 'replacement_processing', {
    changedBy: adminId,
    customerMessage: 'Your replacement has been approved and is being processed.',
    internalNotes: `Replacement approved by admin ${adminId}`,
  });

  return { success: true };
}

/**
 * Update replacement shipment details
 */
export async function updateReplacementShipment(
  replacementOrderId: string,
  trackingNumber: string,
  carrierName: string,
  adminId: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  // Update replacement order
  const { data: replacement, error: updateError } = await supabase
    .from('replacement_orders')
    .update({
      tracking_number: trackingNumber,
      carrier_name: carrierName,
      status: 'shipped',
      shipped_at: new Date().toISOString(),
    } as any)
    .eq('id', replacementOrderId)
    .select()
    .single();

  if (updateError || !replacement) {
    return { success: false, error: 'Failed to update replacement shipment' };
  }

  // Update request status
  await updateRequestStatus((replacement as any).original_request_id, 'replacement_shipped', {
    changedBy: adminId,
    customerMessage: `Your replacement has been shipped. Tracking: ${trackingNumber}`,
    internalNotes: `Shipped with ${carrierName}`,
  });

  return { success: true };
}

// =============================================
// UTILITY FUNCTIONS
// =============================================

/**
 * Add internal note to request (not visible to customer)
 */
export async function addInternalNote(
  requestId: string,
  note: string,
  adminId: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  const { data: request } = await supabase
    .from('after_sales_requests')
    .select('admin_notes')
    .eq('id', requestId)
    .single();

  if (!request) {
    return { success: false, error: 'Request not found' };
  }

  const existingNotes = (request as any).admin_notes || '';
  const timestamp = new Date().toISOString();
  const newNote = `[${timestamp}] Admin ${adminId}: ${note}`;
  const updatedNotes = existingNotes ? `${existingNotes}\n${newNote}` : newNote;

  const { error } = await supabase
    .from('after_sales_requests')
    .update({ admin_notes: updatedNotes } as any)
    .eq('id', requestId);

  if (error) {
    return { success: false, error: 'Failed to add note' };
  }

  return { success: true };
}

/**
 * Get dashboard statistics
 */
export async function getDashboardStats(): Promise<{
  pending_review: number;
  pending_pickup: number;
  pending_inspection: number;
  pending_refund: number;
  total_today: number;
  total_week: number;
}> {
  const supabase = await createClient();

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  // Get counts
  const { data: submitted } = await supabase
    .from('after_sales_requests')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'submitted');

  const { data: pickupArranged } = await supabase
    .from('after_sales_requests')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'pickup_arranged');

  const { data: productReceived } = await supabase
    .from('after_sales_requests')
    .select('id', { count: 'exact', head: true })
    .in('status', ['product_received', 'inspection_in_progress']);

  const { data: refundInitiated } = await supabase
    .from('after_sales_requests')
    .select('id', { count: 'exact', head: true })
    .in('status', ['refund_initiated', 'refund_processing']);

  const { data: todayRequests } = await supabase
    .from('after_sales_requests')
    .select('id', { count: 'exact', head: true })
    .gte('created_at', today.toISOString());

  const { data: weekRequests } = await supabase
    .from('after_sales_requests')
    .select('id', { count: 'exact', head: true })
    .gte('created_at', weekAgo.toISOString());

  return {
    pending_review: submitted?.length || 0,
    pending_pickup: pickupArranged?.length || 0,
    pending_inspection: productReceived?.length || 0,
    pending_refund: refundInitiated?.length || 0,
    total_today: todayRequests?.length || 0,
    total_week: weekRequests?.length || 0,
  };
}

// Export all admin functions
export const AdminAfterSalesService = {
  approveRequest,
  rejectRequest,
  schedulePickup,
  confirmProductReceived,
  recordInspection,
  approveReplacement,
  updateReplacementShipment,
  addInternalNote,
  getDashboardStats,
};
