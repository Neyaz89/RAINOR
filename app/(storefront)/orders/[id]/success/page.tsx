'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Spinner from '@/components/ui/Spinner';
import { createClient } from '@/lib/supabase/client';
import { OrderWithItems } from '@/types';
import { formatPrice, formatDateTime } from '@/lib/utils';
import { CheckCircle, Package, Mail, Phone, MapPin } from 'lucide-react';

export default function OrderSuccessPage() {
  const params = useParams();
  const orderId = params.id as string;
  const [order, setOrder] = useState<OrderWithItems | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  const fetchOrder = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        items:order_items(*)
      `)
      .eq('id', orderId)
      .single();

    if (!error && data) {
      setOrder(data as any);
    }
    setIsLoading(false);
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
            <p className="text-gray-600 mb-6">We couldn't find this order.</p>
            <Link href="/account/orders">
              <Button variant="primary">View All Orders</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const shippingAddress = order.shipping_address as any;

  return (
    <div className="container-custom section">
      <div className="max-w-4xl mx-auto">
        {/* Success Header */}
        <Card padding="lg" className="text-center mb-8">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-charcoal mb-3">
            Order Placed Successfully!
          </h1>
          <p className="text-lg text-gray-600 mb-6">
            Thank you for your purchase. Your order has been confirmed.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <div className="text-sm">
              <span className="text-gray-600">Order Number:</span>{' '}
              <span className="font-bold text-brand-blue">{order.order_number}</span>
            </div>
            <Badge variant="success" size="lg">
              {order.status.replace('_', ' ').toUpperCase()}
            </Badge>
          </div>
        </Card>

        {/* Order Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <Card padding="lg">
            <h2 className="text-xl font-semibold text-charcoal mb-4 flex items-center gap-2">
              <Package className="w-5 h-5 text-brand-blue" />
              Order Items
            </h2>
            <div className="space-y-4">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <div>
                    <p className="font-medium text-charcoal">{item.product_name}</p>
                    {item.variant_name && (
                      <p className="text-sm text-gray-600">{item.variant_name}</p>
                    )}
                    <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-charcoal">
                      {formatPrice(item.total_price)}
                    </p>
                    <p className="text-sm text-gray-500">
                      {formatPrice(item.unit_price)} each
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-200 mt-4 pt-4 space-y-2">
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
              <div className="flex justify-between pt-2 border-t">
                <span className="font-semibold text-charcoal">Total</span>
                <span className="text-xl font-bold text-brand-blue">
                  {formatPrice(order.total_amount)}
                </span>
              </div>
            </div>
          </Card>

          <Card padding="lg">
            <h2 className="text-xl font-semibold text-charcoal mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-brand-blue" />
              Delivery Information
            </h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-medium text-charcoal mb-2">Shipping Address</h3>
                <p className="text-gray-700">{shippingAddress.full_name}</p>
                <p className="text-gray-600 text-sm">{shippingAddress.address_line1}</p>
                {shippingAddress.address_line2 && (
                  <p className="text-gray-600 text-sm">{shippingAddress.address_line2}</p>
                )}
                <p className="text-gray-600 text-sm">
                  {shippingAddress.city}, {shippingAddress.state} {shippingAddress.postal_code}
                </p>
                <p className="text-gray-600 text-sm">{shippingAddress.country}</p>
              </div>
              <div>
                <h3 className="font-medium text-charcoal mb-2 flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  Contact
                </h3>
                <p className="text-gray-600 text-sm">{order.customer_phone}</p>
              </div>
              <div>
                <h3 className="font-medium text-charcoal mb-2 flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email
                </h3>
                <p className="text-gray-600 text-sm">{order.customer_email}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Next Steps */}
        <Card padding="lg">
          <h2 className="text-xl font-semibold text-charcoal mb-4">What's Next?</h2>
          <div className="space-y-3 text-gray-600">
            <p className="flex items-start gap-2">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <span>Order confirmation email sent to {order.customer_email}</span>
            </p>
            <p className="flex items-start gap-2">
              <Package className="w-5 h-5 text-brand-blue flex-shrink-0 mt-0.5" />
              <span>Your order is being prepared for shipment</span>
            </p>
            <p className="flex items-start gap-2">
              <Mail className="w-5 h-5 text-brand-blue flex-shrink-0 mt-0.5" />
              <span>You'll receive tracking information once shipped</span>
            </p>
          </div>
        </Card>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 mt-8">
          <Link href="/products" className="flex-1">
            <Button variant="outline" fullWidth>
              Continue Shopping
            </Button>
          </Link>
          <Link href="/account/orders" className="flex-1">
            <Button variant="primary" fullWidth>
              View All Orders
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
