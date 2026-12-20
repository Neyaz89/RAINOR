'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Spinner from '@/components/ui/Spinner';
import { useAuth } from '@/lib/auth/context';
import { createClient } from '@/lib/supabase/client';
import { OrderWithItems } from '@/types';
import { formatPrice, formatDateTime } from '@/lib/utils';
import { ArrowLeft, Package, Truck, Mail, Phone, MapPin, CreditCard } from 'lucide-react';

function OrderDetailPageContent() {
  const params = useParams();
  const orderId = params.id as string;
  const { user } = useAuth();
  const [order, setOrder] = useState<OrderWithItems | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    if (user) {
      fetchOrder();
    }
  }, [user, orderId]);

  const fetchOrder = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        items:order_items(*)
      `)
      .eq('id', orderId)
      .eq('user_id', user!.id)
      .single();

    if (!error && data) {
      setOrder(data as any);
    }
    setIsLoading(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
      case 'delivered':
        return 'success';
      case 'processing':
      case 'shipped':
        return 'info';
      case 'pending_payment':
        return 'warning';
      case 'cancelled':
      case 'refunded':
        return 'error';
      default:
        return 'default';
    }
  };

  if (isLoading) {
    return (
      <div className="container-custom section">
        <div className="flex items-center justify-center min-h-[400px]">
          <Spinner size="lg" label="Loading order details..." />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container-custom section">
        <Card padding="lg">
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-charcoal mb-2">Order Not Found</h2>
            <p className="text-gray-600 mb-6">
              We couldn't find this order or you don't have permission to view it.
            </p>
            <Link href="/account/orders">
              <Button variant="primary">View All Orders</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const shippingAddress = order.shipping_address as any;
  const billingAddress = order.billing_address as any;

  return (
    <div className="container-custom section">
      <div className="max-w-6xl mx-auto">
        <Link
          href="/account/orders"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-brand-blue mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Orders
        </Link>

        {/* Order Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-charcoal mb-2">
                Order #{order.order_number}
              </h1>
              <p className="text-gray-600">
                Placed on {formatDateTime(order.created_at)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={getStatusColor(order.status)} size="lg">
                {order.status.replace('_', ' ').toUpperCase()}
              </Badge>
              <Badge 
                variant={order.payment_status === 'completed' ? 'success' : 'warning'}
                size="lg"
              >
                {order.payment_status === 'completed' ? 'PAID' : 'PAYMENT ' + order.payment_status.toUpperCase()}
              </Badge>
            </div>
          </div>
        </div>

        {/* Order Timeline */}
        <Card padding="lg" className="mb-8">
          <h2 className="text-xl font-semibold text-charcoal mb-6">Order Status</h2>
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200" />
            <div className="space-y-6">
              <div className="relative flex gap-4">
                <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center z-10">
                  <Package className="w-4 h-4 text-green-600" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-charcoal">Order Confirmed</p>
                  <p className="text-sm text-gray-600">{formatDateTime(order.created_at)}</p>
                </div>
              </div>
              {order.status === 'processing' && (
                <div className="relative flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center z-10">
                    <Package className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-charcoal">Processing</p>
                    <p className="text-sm text-gray-600">Your order is being prepared</p>
                  </div>
                </div>
              )}
              {(order.status === 'shipped' || order.status === 'delivered') && (
                <div className="relative flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center z-10">
                    <Truck className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-charcoal">Shipped</p>
                    <p className="text-sm text-gray-600">
                      {order.tracking_number 
                        ? `Tracking: ${order.tracking_number}` 
                        : 'Your order is on the way'}
                    </p>
                  </div>
                </div>
              )}
              {order.status === 'delivered' && (
                <div className="relative flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center z-10">
                    <Package className="w-4 h-4 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-charcoal">Delivered</p>
                    <p className="text-sm text-gray-600">Order successfully delivered</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Order Items */}
          <div className="lg:col-span-2">
            <Card padding="lg">
              <h2 className="text-xl font-semibold text-charcoal mb-6">Order Items</h2>
              <div className="space-y-4">
                {order.items.map((item) => (
                  <div key={item.id} className="flex gap-4 pb-4 border-b border-gray-200 last:border-0">
                    <div className="flex-1">
                      <Link
                        href={`/products/${item.product_id}`}
                        className="font-medium text-charcoal hover:text-brand-blue transition-colors"
                      >
                        {item.product_name}
                      </Link>
                      {item.variant_name && (
                        <p className="text-sm text-gray-600 mt-1">{item.variant_name}</p>
                      )}
                      {item.sku && (
                        <p className="text-xs text-gray-500 mt-1">SKU: {item.sku}</p>
                      )}
                      <p className="text-sm text-gray-600 mt-2">Quantity: {item.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-charcoal">
                        {formatPrice(item.total_price)}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        {formatPrice(item.unit_price)} each
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Summary */}
              <div className="border-t border-gray-200 mt-6 pt-6 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">{formatPrice(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-medium">
                    {order.shipping_cost === 0 ? (
                      <span className="text-green-600">FREE</span>
                    ) : (
                      formatPrice(order.shipping_cost)
                    )}
                  </span>
                </div>
                {order.tax_amount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tax</span>
                    <span className="font-medium">{formatPrice(order.tax_amount)}</span>
                  </div>
                )}
                {order.discount_amount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Discount</span>
                    <span className="font-medium text-green-600">
                      -{formatPrice(order.discount_amount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between pt-3 border-t border-gray-200">
                  <span className="font-semibold text-charcoal">Total</span>
                  <span className="text-xl font-bold text-brand-blue">
                    {formatPrice(order.total_amount)}
                  </span>
                </div>
              </div>
            </Card>
          </div>

          {/* Order Details */}
          <div className="space-y-6">
            {/* Shipping Information */}
            <Card padding="lg">
              <h2 className="text-lg font-semibold text-charcoal mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-brand-blue" />
                Shipping Address
              </h2>
              <div className="text-sm text-gray-700 space-y-1">
                <p className="font-medium text-charcoal">{shippingAddress.full_name}</p>
                <p>{shippingAddress.address_line1}</p>
                {shippingAddress.address_line2 && <p>{shippingAddress.address_line2}</p>}
                <p>
                  {shippingAddress.city}, {shippingAddress.state} {shippingAddress.postal_code}
                </p>
                <p>{shippingAddress.country}</p>
                <p className="flex items-center gap-2 mt-3">
                  <Phone className="w-4 h-4" />
                  {shippingAddress.phone}
                </p>
              </div>
            </Card>

            {/* Contact Information */}
            <Card padding="lg">
              <h2 className="text-lg font-semibold text-charcoal mb-4 flex items-center gap-2">
                <Mail className="w-5 h-5 text-brand-blue" />
                Contact
              </h2>
              <div className="text-sm text-gray-700 space-y-2">
                <p>{order.customer_email}</p>
                <p>{order.customer_phone}</p>
              </div>
            </Card>

            {/* Payment Information */}
            <Card padding="lg">
              <h2 className="text-lg font-semibold text-charcoal mb-4 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-brand-blue" />
                Payment
              </h2>
              <div className="text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Method</span>
                  <span className="font-medium text-charcoal capitalize">
                    {order.payment_method}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Status</span>
                  <Badge variant={order.payment_status === 'completed' ? 'success' : 'warning'}>
                    {order.payment_status.toUpperCase()}
                  </Badge>
                </div>
                {order.razorpay_payment_id && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <p className="text-xs text-gray-500">
                      Payment ID: {order.razorpay_payment_id}
                    </p>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>

        {/* Actions */}
        {order.status === 'delivered' && (
          <Card padding="lg">
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href={`/warranty/claim?order=${order.order_number}`} className="flex-1">
                <Button variant="outline" fullWidth>
                  Request Warranty Service
                </Button>
              </Link>
              <Link href={`/support?order=${order.order_number}`} className="flex-1">
                <Button variant="outline" fullWidth>
                  Contact Support
                </Button>
              </Link>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

export default function OrderDetailPage() {
  return (
    <ProtectedRoute>
      <OrderDetailPageContent />
    </ProtectedRoute>
  );
}
