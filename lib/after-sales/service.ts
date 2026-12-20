/**
 * RAINOR After-Sales Service
 * Server-side business logic for cancellation, return, replacement, and refunds
 */

import { createClient } from '@/lib/supabase/server';
import type {
  AfterSalesRequest,
  AfterSalesRequestWithDetails,
  ReturnEligibility,
  RefundCalculation,
  CancellationRequestInput,
  ReturnRequestInput,
  ReplacementRequestInput,
  AdminReviewInput,
  PickupScheduleInput,
  InspectionInput,
  RefundInitiationInput,
  RequestStatus,
} from '@/types';

// =============================================
// ELIGIBILITY CHECKS
// =============================================

/**
 * Check if an order is eligible for cancellation
 */
export async function checkCancellationEligibility(orderId: string): Promise<{
  eligible: boolean;
  reason: string;
}> {
  const supabase = await createClient();
  
  const { data: order, error } = await supabase
    .from('orders')
    .select('status, payment_status')
    .eq('id', orderId)
    .single();
  
  if (error || !order) {
    return { eligible: false, reason: 'Order not found' };
  }
  
  // Check if order is already shipped
  if (['shipped', 'delivered', 'cancelled', 'refunded'].includes((order as any).status)) {
    return { eligible: false, reason: 'Order cannot be cancelled after shipment' };
  }
  
  // Check for existing cancellation request
  const { data: existingRequest } = await supabase
    .from('after_sales_requests')
    .select('id')
    .eq('order_id', orderId)
    .eq('request_type', 'cancellation')
    .not('status', 'in', '(rejected,completed,cancelled)')
    .single();
  
  if (existingRequest) {
    return { eligible: false, reason: 'Cancellation request already exists' };
  }
  
  return { eligible: true, reason: 'Eligible for cancellation' };
}

/**
 * Check if an order/item is eligible for return
 */
export async function checkReturnEligibility(
  orderId: string,
  orderItemId?: string
): Promise<ReturnEligibility> {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .rpc('check_return_eligibility', {
      p_order_id: orderId,
      p_order_item_id: orderItemId || null,
    })
    .single();
  
  if (error) {
    console.error('Error checking return eligibility:', error);
    return {
      eligible: false,
      reason: 'Unable to check eligibility',
      days_remaining: 0,
    };
  }
  
  return data as ReturnEligibility;
}

/**
 * Check if a product is eligible for replacement
 */
export async function checkReplacementEligibility(
  orderId: string,
  orderItemId: string
): Promise<{ eligible: boolean; reason: string; stockAvailable: boolean }> {
  const supabase = await createClient();
  
  // Check return eligibility first
  const returnEligibility = await checkReturnEligibility(orderId, orderItemId);
  
  if (!returnEligibility.eligible) {
    return {
      eligible: false,
      reason: returnEligibility.reason,
      stockAvailable: false,
    };
  }
  
  // Get order item details
  const { data: orderItem, error: itemError } = await supabase
    .from('order_items')
    .select('product_id, variant_id, quantity')
    .eq('id', orderItemId)
    .single();
  
  if (itemError || !orderItem) {
    return { eligible: false, reason: 'Order item not found', stockAvailable: false };
  }
  
  // Check stock availability
  if ((orderItem as any).variant_id) {
    const { data: variant } = await supabase
      .from('product_variants')
      .select('stock_quantity, is_available')
      .eq('id', (orderItem as any).variant_id)
      .single();
    
    if (!variant || !(variant as any).is_available || (variant as any).stock_quantity < (orderItem as any).quantity) {
      return {
        eligible: true,
        reason: 'Replacement stock unavailable - requires admin review',
        stockAvailable: false,
      };
    }
  }
  
  return { eligible: true, reason: 'Eligible for replacement', stockAvailable: true };
}

// =============================================
// REQUEST CREATION
// =============================================

/**
 * Create a cancellation request
 */
export async function createCancellationRequest(
  userId: string,
  input: CancellationRequestInput
): Promise<{ success: boolean; data?: AfterSalesRequest; error?: string }> {
  const supabase = await createClient();
  
  // Check eligibility
  const eligibility = await checkCancellationEligibility(input.order_id);
  if (!eligibility.eligible) {
    return { success: false, error: eligibility.reason };
  }
  
  // Generate request number
  const { data: requestNumber, error: numberError } = await supabase
    .rpc('generate_request_number', { p_type: 'cancellation' })
    .single();
  
  if (numberError) {
    console.error('Error generating request number:', numberError);
    return { success: false, error: 'Failed to generate request number' };
  }
  
  // Create request
  const { data: request, error: createError } = await supabase
    .from('after_sales_requests')
    .insert({
      request_number: requestNumber as any,
      request_type: 'cancellation',
      user_id: userId,
      order_id: input.order_id,
      reason: input.reason,
      description: input.description || null,
      status: 'submitted',
    } as any)
    .select()
    .single();
  
  if (createError) {
    console.error('Error creating cancellation request:', createError);
    return { success: false, error: 'Failed to create cancellation request' };
  }
  
  // Create status history
  await supabase.from('request_status_history').insert({
    request_id: (request as any).id,
    to_status: 'submitted',
    customer_visible_message: 'Your cancellation request has been submitted and is under review.',
  } as any);
  
  return { success: true, data: request as any };
}

/**
 * Create a return request
 */
export async function createReturnRequest(
  userId: string,
  input: ReturnRequestInput
): Promise<{ success: boolean; data?: AfterSalesRequest; error?: string }> {
  const supabase = await createClient();
  
  // Check eligibility
  const eligibility = await checkReturnEligibility(input.order_id, input.order_item_id);
  if (!eligibility.eligible) {
    return { success: false, error: eligibility.reason };
  }
  
  // Generate request number
  const { data: requestNumber, error: numberError } = await supabase
    .rpc('generate_request_number', { p_type: 'return' })
    .single();
  
  if (numberError) {
    return { success: false, error: 'Failed to generate request number' };
  }
  
  // Create request
  const { data: request, error: createError } = await supabase
    .from('after_sales_requests')
    .insert({
      request_number: requestNumber as any,
      request_type: 'return',
      user_id: userId,
      order_id: input.order_id,
      order_item_id: input.order_item_id || null,
      reason: input.reason,
      description: input.description || null,
      evidence_urls: input.evidence_urls || null,
      status: 'submitted',
    } as any)
    .select()
    .single();
  
  if (createError) {
    console.error('Error creating return request:', createError);
    return { success: false, error: 'Failed to create return request' };
  }
  
  // Create status history
  await supabase.from('request_status_history').insert({
    request_id: (request as any).id,
    to_status: 'submitted',
    customer_visible_message: `Your return request has been submitted. You have ${eligibility.days_remaining} days remaining in your return window.`,
  } as any);
  
  return { success: true, data: request as any };
}

/**
 * Create a replacement request
 */
export async function createReplacementRequest(
  userId: string,
  input: ReplacementRequestInput
): Promise<{ success: boolean; data?: AfterSalesRequest; error?: string }> {
  const supabase = await createClient();
  
  // Check eligibility
  const eligibility = await checkReplacementEligibility(input.order_id, input.order_item_id);
  if (!eligibility.eligible) {
    return { success: false, error: eligibility.reason };
  }
  
  // Generate request number
  const { data: requestNumber, error: numberError } = await supabase
    .rpc('generate_request_number', { p_type: 'replacement' })
    .single();
  
  if (numberError) {
    return { success: false, error: 'Failed to generate request number' };
  }
  
  // Create request
  const { data: request, error: createError } = await supabase
    .from('after_sales_requests')
    .insert({
      request_number: requestNumber as any,
      request_type: 'replacement',
      user_id: userId,
      order_id: input.order_id,
      order_item_id: input.order_item_id,
      reason: input.reason,
      description: input.description,
      evidence_urls: input.evidence_urls || null,
      status: 'submitted',
      metadata: { stock_available: eligibility.stockAvailable },
    } as any)
    .select()
    .single();
  
  if (createError) {
    console.error('Error creating replacement request:', createError);
    return { success: false, error: 'Failed to create replacement request' };
  }
  
  // Create status history
  const message = eligibility.stockAvailable
    ? 'Your replacement request has been submitted and is under review.'
    : 'Your replacement request has been submitted. Replacement stock is currently unavailable - our team will review alternatives.';
  
  await supabase.from('request_status_history').insert({
    request_id: (request as any).id,
    to_status: 'submitted',
    customer_visible_message: message,
  } as any);
  
  return { success: true, data: request as any };
}

// =============================================
// REQUEST RETRIEVAL
// =============================================

/**
 * Get a single request with all details
 */
export async function getRequestWithDetails(
  requestId: string
): Promise<AfterSalesRequestWithDetails | null> {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from('after_sales_requests')
    .select(`
      *,
      order:orders(*),
      order_item:order_items(*),
      status_history:request_status_history(*),
      pickup_details(*),
      inspection_record:inspection_records(*),
      refund:refunds(*),
      replacement_order:replacement_orders(*)
    `)
    .eq('id', requestId)
    .single();
  
  if (error) {
    console.error('Error fetching request details:', error);
    return null;
  }
  
  return data as any;
}

/**
 * Get all requests for a user
 */
export async function getUserRequests(
  userId: string,
  options?: { type?: string; status?: string; limit?: number }
): Promise<AfterSalesRequest[]> {
  const supabase = await createClient();
  
  let query = supabase
    .from('after_sales_requests')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  
  if (options?.type) {
    query = query.eq('request_type', options.type);
  }
  
  if (options?.status) {
    query = query.eq('status', options.status);
  }
  
  if (options?.limit) {
    query = query.limit(options.limit);
  }
  
  const { data, error } = await query;
  
  if (error) {
    console.error('Error fetching user requests:', error);
    return [];
  }
  
  return (data || []) as any;
}

/**
 * Get all requests for admin dashboard
 */
export async function getAllRequests(options?: {
  type?: string;
  status?: string;
  page?: number;
  per_page?: number;
}): Promise<{ data: AfterSalesRequest[]; total: number }> {
  const supabase = await createClient();
  
  const page = options?.page || 1;
  const perPage = options?.per_page || 20;
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;
  
  let query = supabase
    .from('after_sales_requests')
    .select('*', { count: 'exact' })
    .order('submitted_at', { ascending: false })
    .range(from, to);
  
  if (options?.type) {
    query = query.eq('request_type', options.type);
  }
  
  if (options?.status) {
    query = query.eq('status', options.status);
  }
  
  const { data, error, count } = await query;
  
  if (error) {
    console.error('Error fetching all requests:', error);
    return { data: [], total: 0 };
  }
  
  return { data: (data || []) as any, total: count || 0 };
}

// =============================================
// STATUS UPDATES
// =============================================

/**
 * Update request status with history tracking
 */
export async function updateRequestStatus(
  requestId: string,
  newStatus: RequestStatus,
  options?: {
    changedBy?: string;
    changeReason?: string;
    customerMessage?: string;
    internalNotes?: string;
  }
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
  
  const oldStatus = (request as any).status;
  
  // Update request status
  const { error: updateError } = await supabase
    .from('after_sales_requests')
    .update({ status: newStatus } as any)
    .eq('id', requestId);
  
  if (updateError) {
    console.error('Error updating request status:', updateError);
    return { success: false, error: 'Failed to update status' };
  }
  
  // Create status history entry
  await supabase.from('request_status_history').insert({
    request_id: requestId,
    from_status: oldStatus,
    to_status: newStatus,
    changed_by: options?.changedBy || null,
    change_reason: options?.changeReason || null,
    customer_visible_message: options?.customerMessage || null,
    internal_notes: options?.internalNotes || null,
  } as any);
  
  return { success: true };
}

// Export all functions
export const AfterSalesService = {
  // Eligibility
  checkCancellationEligibility,
  checkReturnEligibility,
  checkReplacementEligibility,
  
  // Request creation
  createCancellationRequest,
  createReturnRequest,
  createReplacementRequest,
  
  // Request retrieval
  getRequestWithDetails,
  getUserRequests,
  getAllRequests,
  
  // Status updates
  updateRequestStatus,
};
