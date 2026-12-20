import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createRazorpayOrder } from '@/lib/razorpay/server';
import { generateOrderNumber } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const body = await request.json();
    const {
      customer_email,
      customer_phone,
      shipping_address,
      billing_address,
      payment_method,
      cart_items,
      subtotal,
      shipping_cost,
      tax_amount,
      total_amount,
    } = body;

    // Generate order number
    const orderNumber = generateOrderNumber();

    // Create order in database
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert([
        {
          user_id: user?.id || null,
          order_number: orderNumber,
          status: 'pending_payment',
          payment_status: 'pending',
          subtotal,
          shipping_cost,
          tax_amount,
          discount_amount: 0,
          total_amount,
          currency: 'INR',
          customer_email,
          customer_phone,
          shipping_address,
          billing_address: billing_address || shipping_address,
          payment_method,
        },
      ])
      .select()
      .single();

    if (orderError) throw orderError;

    // Create order items
    const orderItems = cart_items.map((item: any) => ({
      order_id: order.id,
      product_id: item.product_id,
      variant_id: item.variant_id,
      product_name: item.product_name,
      variant_name: item.variant_name,
      sku: item.sku,
      quantity: item.quantity,
      unit_price: item.unit_price,
      total_price: item.unit_price * item.quantity,
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems);

    if (itemsError) throw itemsError;

    // Create Razorpay order
    const razorpayOrder = await createRazorpayOrder({
      amount: Math.round(total_amount * 100), // Convert to paise
      currency: 'INR',
      receipt: orderNumber,
      notes: {
        order_id: order.id,
        customer_email,
      },
    });

    // Update order with Razorpay order ID
    await supabase
      .from('orders')
      .update({ razorpay_order_id: razorpayOrder.id })
      .eq('id', order.id);

    return NextResponse.json({
      order,
      razorpay_order: razorpayOrder,
    });
  } catch (error) {
    console.error('Order creation error:', error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}
