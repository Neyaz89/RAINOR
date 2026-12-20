/**
 * RAINOR Inventory Management for After-Sales
 * Handles stock reservations, restocking, and inventory consistency
 */

import { createClient } from '@/lib/supabase/server';

// =============================================
// STOCK RESERVATION FOR REPLACEMENTS
// =============================================

/**
 * Reserve stock for a replacement order
 */
export async function reserveStockForReplacement(
  productId: string,
  variantId: string | null,
  quantity: number,
  replacementOrderId: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  // Use database transaction for concurrency safety
  if (!variantId) {
    return { success: false, error: 'Variant ID required for stock reservation' };
  }

  try {
    // Check current stock
    const { data: variant, error: fetchError } = await supabase
      .from('product_variants')
      .select('stock_quantity, is_available')
      .eq('id', variantId)
      .single();

    if (fetchError || !variant) {
      return { success: false, error: 'Variant not found' };
    }

    if (!variant.is_available || variant.stock_quantity < quantity) {
      return { success: false, error: 'Insufficient stock available' };
    }

    // Decrement stock using RPC function (atomic operation)
    const { error: decrementError } = await supabase.rpc('decrement_stock', {
      p_variant_id: variantId,
      p_quantity: quantity,
    });

    if (decrementError) {
      console.error('Error decrementing stock:', decrementError);
      return { success: false, error: 'Failed to reserve stock' };
    }

    // Update replacement order to mark stock as reserved
    await supabase
      .from('replacement_orders')
      .update({
        stock_reserved: true,
        stock_reserved_at: new Date().toISOString(),
      })
      .eq('id', replacementOrderId);

    return { success: true };
  } catch (error) {
    console.error('Error in stock reservation:', error);
    return { success: false, error: 'Stock reservation failed' };
  }
}

/**
 * Release reserved stock (if replacement cancelled or failed)
 */
export async function releaseReservedStock(
  replacementOrderId: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  // Get replacement order details
  const { data: replacement, error: fetchError } = await supabase
    .from('replacement_orders')
    .select('variant_id, quantity, stock_reserved')
    .eq('id', replacementOrderId)
    .single();

  if (fetchError || !replacement) {
    return { success: false, error: 'Replacement order not found' };
  }

  if (!replacement.stock_reserved || !replacement.variant_id) {
    return { success: false, error: 'No stock to release' };
  }

  // Increment stock back
  const { error: incrementError } = await supabase.rpc('increment_stock', {
    p_variant_id: replacement.variant_id,
    p_quantity: replacement.quantity,
  });

  if (incrementError) {
    console.error('Error releasing stock:', incrementError);
    return { success: false, error: 'Failed to release stock' };
  }

  // Update replacement order
  await supabase
    .from('replacement_orders')
    .update({
      stock_reserved: false,
      status: 'cancelled',
    })
    .eq('id', replacementOrderId);

  return { success: true };
}

// =============================================
// RESTOCKING RETURNED PRODUCTS
// =============================================

/**
 * Restock returned product after inspection
 */
export async function restockReturnedProduct(
  orderItemId: string,
  inspectionResult: 'passed' | 'failed' | 'partial',
  restockLocation?: string,
  notes?: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  // Only restock if inspection passed
  if (inspectionResult === 'failed') {
    return { success: false, error: 'Cannot restock failed inspection items' };
  }

  // Get order item details
  const { data: orderItem, error: fetchError } = await supabase
    .from('order_items')
    .select('variant_id, quantity')
    .eq('id', orderItemId)
    .single();

  if (fetchError || !orderItem) {
    return { success: false, error: 'Order item not found' };
  }

  if (!orderItem.variant_id) {
    return { success: false, error: 'No variant to restock' };
  }

  // For partial inspection, reduce quantity by half (or use custom logic)
  const restockQuantity =
    inspectionResult === 'partial'
      ? Math.floor(orderItem.quantity / 2)
      : orderItem.quantity;

  // Increment stock
  const { error: incrementError } = await supabase.rpc('increment_stock', {
    p_variant_id: orderItem.variant_id,
    p_quantity: restockQuantity,
  });

  if (incrementError) {
    console.error('Error restocking:', incrementError);
    return { success: false, error: 'Failed to restock product' };
  }

  // Log the restock operation
  console.log(
    `Restocked ${restockQuantity} units of variant ${orderItem.variant_id} to ${
      restockLocation || 'main'
    }. Notes: ${notes || 'None'}`
  );

  return { success: true };
}

// =============================================
// DUPLICATE PREVENTION
// =============================================

/**
 * Check if replacement already exists for a request
 */
export async function checkDuplicateReplacement(
  requestId: string
): Promise<{ exists: boolean; replacementOrderId?: string }> {
  const supabase = await createClient();

  const { data: existing, error } = await supabase
    .from('replacement_orders')
    .select('id')
    .eq('original_request_id', requestId)
    .single();

  if (error && error.code !== 'PGRST116') {
    // PGRST116 is "not found" error
    console.error('Error checking duplicate replacement:', error);
  }

  return {
    exists: !!existing,
    replacementOrderId: existing?.id,
  };
}

/**
 * Prevent duplicate stock reservation
 */
export async function preventDuplicateReservation(
  productId: string,
  variantId: string | null,
  quantity: number
): Promise<{ allowed: boolean; reason?: string }> {
  const supabase = await createClient();

  if (!variantId) {
    return { allowed: false, reason: 'Variant ID required' };
  }

  // Check if there are pending reservations for this variant
  const { data: pendingReplacements, error } = await supabase
    .from('replacement_orders')
    .select('quantity, stock_reserved')
    .eq('variant_id', variantId)
    .eq('stock_reserved', true)
    .in('status', ['pending', 'approved', 'processing']);

  if (error) {
    console.error('Error checking pending reservations:', error);
    return { allowed: false, reason: 'Could not verify stock availability' };
  }

  // Calculate total reserved stock
  const totalReserved = pendingReplacements?.reduce(
    (sum, r) => sum + r.quantity,
    0
  ) || 0;

  // Check available stock
  const { data: variant } = await supabase
    .from('product_variants')
    .select('stock_quantity')
    .eq('id', variantId)
    .single();

  if (!variant) {
    return { allowed: false, reason: 'Variant not found' };
  }

  const availableStock = variant.stock_quantity - totalReserved;

  if (availableStock < quantity) {
    return {
      allowed: false,
      reason: `Insufficient stock. Available: ${availableStock}, Requested: ${quantity}`,
    };
  }

  return { allowed: true };
}

// =============================================
// STOCK ADJUSTMENT LOGGING
// =============================================

/**
 * Log stock adjustment for audit trail
 */
async function logStockAdjustment(
  variantId: string,
  quantityChange: number,
  reason: string,
  referenceId?: string,
  referenceType?: 'return' | 'replacement' | 'adjustment'
): Promise<void> {
  // This would ideally go to a stock_adjustments audit table
  // For now, just log to console
  console.log('Stock Adjustment:', {
    variantId,
    quantityChange,
    reason,
    referenceId,
    referenceType,
    timestamp: new Date().toISOString(),
  });

  // TODO: Create stock_adjustments table and insert record
}

// =============================================
// UTILITY FUNCTIONS
// =============================================

/**
 * Check low stock alert for variant
 */
export async function checkLowStockAlert(
  variantId: string
): Promise<{ isLowStock: boolean; currentStock: number; threshold: number }> {
  const supabase = await createClient();

  const { data: variant } = await supabase
    .from('product_variants')
    .select('stock_quantity, low_stock_threshold')
    .eq('id', variantId)
    .single();

  if (!variant) {
    return { isLowStock: false, currentStock: 0, threshold: 0 };
  }

  return {
    isLowStock: variant.stock_quantity <= variant.low_stock_threshold,
    currentStock: variant.stock_quantity,
    threshold: variant.low_stock_threshold,
  };
}

/**
 * Get stock availability for multiple variants
 */
export async function checkBulkStockAvailability(
  variantIds: string[]
): Promise<
  Record<
    string,
    { available: boolean; quantity: number; reserved: number }
  >
> {
  const supabase = await createClient();

  const { data: variants } = await supabase
    .from('product_variants')
    .select('id, stock_quantity, is_available')
    .in('id', variantIds);

  const result: Record<
    string,
    { available: boolean; quantity: number; reserved: number }
  > = {};

  for (const variant of variants || []) {
    // Get reserved quantity
    const { data: reservations } = await supabase
      .from('replacement_orders')
      .select('quantity')
      .eq('variant_id', variant.id)
      .eq('stock_reserved', true)
      .in('status', ['pending', 'approved', 'processing']);

    const reserved =
      reservations?.reduce((sum, r) => sum + r.quantity, 0) || 0;

    result[variant.id] = {
      available: variant.is_available && variant.stock_quantity > reserved,
      quantity: variant.stock_quantity - reserved,
      reserved,
    };
  }

  return result;
}

// Export all inventory functions
export const InventoryService = {
  reserveStockForReplacement,
  releaseReservedStock,
  restockReturnedProduct,
  checkDuplicateReplacement,
  preventDuplicateReservation,
  checkLowStockAlert,
  checkBulkStockAvailability,
};
