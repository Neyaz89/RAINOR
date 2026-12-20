'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Checkbox from '@/components/ui/Checkbox';
import Spinner from '@/components/ui/Spinner';
import Alert from '@/components/ui/Alert';
import { useAuth } from '@/lib/auth/context';
import { useCart } from '@/lib/cart/context';
import { useToast } from '@/components/ui/Toast';
import { formatPrice, generateOrderNumber } from '@/lib/utils';
import { checkoutSchema } from '@/lib/validations';
import { openRazorpayCheckout } from '@/lib/razorpay/client';
import { z } from 'zod';
import { ArrowLeft, Lock, CreditCard } from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const { cart, clearCart } = useCart();
  const { showToast } = useToast();
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [useShippingAsBilling, setUseShippingAsBilling] = useState(true);
  
  const [formData, setFormData] = useState({
    customer_email: profile?.email || '',
    customer_phone: profile?.phone || '',
    shipping_address: {
      full_name: profile?.full_name || '',
      phone: profile?.phone || '',
      address_line1: '',
      address_line2: '',
      city: '',
      state: '',
      postal_code: '',
      country: 'India',
    },
    billing_address: {
      full_name: '',
      phone: '',
      address_line1: '',
      address_line2: '',
      city: '',
      state: '',
      postal_code: '',
      country: 'India',
    },
    payment_method: 'razorpay' as const,
  });

  const subtotal = cart.subtotal;
  const shipping = subtotal >= 999 ? 0 : 99;
  const tax = 0; // Configure based on requirements
  const total = subtotal + shipping + tax;

  useEffect(() => {
    if (cart.items.length === 0) {
      router.push('/cart');
    }
  }, [cart.items, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setErrors({});

    try {
      const dataToValidate = {
        ...formData,
        use_shipping_as_billing: useShippingAsBilling,
        billing_address: useShippingAsBilling ? formData.shipping_address : formData.billing_address,
      };

      checkoutSchema.parse(dataToValidate);

      // Create order on server
      const orderResponse = await fetch('/api/orders/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...dataToValidate,
          cart_items: cart.items,
          subtotal,
          shipping_cost: shipping,
          tax_amount: tax,
          total_amount: total,
        }),
      });

      if (!orderResponse.ok) {
        throw new Error('Failed to create order');
      }

      const { order, razorpay_order } = await orderResponse.json();

      // Open Razorpay checkout
      await openRazorpayCheckout({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
        amount: razorpay_order.amount,
        currency: razorpay_order.currency,
        name: 'RAINOR',
        description: 'Premium Mobile Accessories',
        order_id: razorpay_order.id,
        prefill: {
          name: formData.shipping_address.full_name,
          email: formData.customer_email,
          contact: formData.customer_phone,
        },
        theme: {
          color: '#012C62',
        },
        handler: async (response) => {
          // Verify payment on server
          const verifyResponse = await fetch('/api/orders/verify-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              order_id: order.id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });

          if (!verifyResponse.ok) {
            throw new Error('Payment verification failed');
          }

          // Clear cart and redirect to success page
          await clearCart();
          
          showToast({
            type: 'success',
            message: 'Order placed successfully!',
            description: 'Thank you for your purchase.',
          });

          router.push(`/orders/${order.id}/success`);
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
            showToast({
              type: 'warning',
              message: 'Payment cancelled',
              description: 'You can complete your order anytime from your orders page.',
            });
          },
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          const path = err.path.join('.');
          fieldErrors[path] = err.message;
        });
        setErrors(fieldErrors);
        showToast({
          type: 'error',
          message: 'Validation failed',
          description: 'Please check the form for errors.',
        });
      } else {
        showToast({
          type: 'error',
          message: 'Checkout failed',
          description: (error as Error).message,
        });
      }
      setIsProcessing(false);
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="container-custom section">
        <Spinner size="lg" label="Redirecting..." />
      </div>
    );
  }

  return (
    <div className="container-custom section px-4 sm:px-6">
      <Link
        href="/cart"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-brand-blue mb-4 sm:mb-6 transition-colors text-sm sm:text-base"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Cart
      </Link>

      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-charcoal mb-2">Checkout</h1>
        <p className="text-sm sm:text-base text-gray-600">Complete your order</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Customer Information */}
            <Card padding="lg">
              <h2 className="text-xl font-semibold text-charcoal mb-6">
                Contact Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Email Address"
                  type="email"
                  value={formData.customer_email}
                  onChange={(e) =>
                    setFormData({ ...formData, customer_email: e.target.value })
                  }
                  error={errors.customer_email}
                  required
                />
                <Input
                  label="Phone Number"
                  type="tel"
                  value={formData.customer_phone}
                  onChange={(e) =>
                    setFormData({ ...formData, customer_phone: e.target.value })
                  }
                  error={errors.customer_phone}
                  required
                  placeholder="10-digit mobile number"
                />
              </div>
            </Card>

            {/* Shipping Address */}
            <Card padding="lg">
              <h2 className="text-xl font-semibold text-charcoal mb-6">
                Shipping Address
              </h2>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    label="Full Name"
                    value={formData.shipping_address.full_name}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        shipping_address: {
                          ...formData.shipping_address,
                          full_name: e.target.value,
                        },
                      })
                    }
                    error={errors['shipping_address.full_name']}
                    required
                  />
                  <Input
                    label="Phone Number"
                    type="tel"
                    value={formData.shipping_address.phone}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        shipping_address: {
                          ...formData.shipping_address,
                          phone: e.target.value,
                        },
                      })
                    }
                    error={errors['shipping_address.phone']}
                    required
                  />
                </div>
                <Input
                  label="Address Line 1"
                  value={formData.shipping_address.address_line1}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      shipping_address: {
                        ...formData.shipping_address,
                        address_line1: e.target.value,
                      },
                    })
                  }
                  error={errors['shipping_address.address_line1']}
                  required
                  placeholder="House number, street name"
                />
                <Input
                  label="Address Line 2 (Optional)"
                  value={formData.shipping_address.address_line2}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      shipping_address: {
                        ...formData.shipping_address,
                        address_line2: e.target.value,
                      },
                    })
                  }
                  placeholder="Apartment, suite, unit, etc."
                />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Input
                    label="City"
                    value={formData.shipping_address.city}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        shipping_address: {
                          ...formData.shipping_address,
                          city: e.target.value,
                        },
                      })
                    }
                    error={errors['shipping_address.city']}
                    required
                  />
                  <Input
                    label="State"
                    value={formData.shipping_address.state}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        shipping_address: {
                          ...formData.shipping_address,
                          state: e.target.value,
                        },
                      })
                    }
                    error={errors['shipping_address.state']}
                    required
                  />
                  <Input
                    label="PIN Code"
                    value={formData.shipping_address.postal_code}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        shipping_address: {
                          ...formData.shipping_address,
                          postal_code: e.target.value,
                        },
                      })
                    }
                    error={errors['shipping_address.postal_code']}
                    required
                    placeholder="6-digit PIN"
                  />
                </div>
              </div>
            </Card>

            {/* Billing Address */}
            <Card padding="lg">
              <div className="mb-6">
                <Checkbox
                  label="Billing address same as shipping address"
                  checked={useShippingAsBilling}
                  onChange={(e) => setUseShippingAsBilling(e.target.checked)}
                />
              </div>

              {!useShippingAsBilling && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold text-charcoal">
                    Billing Address
                  </h2>
                  {/* Billing address fields (same as shipping) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input
                      label="Full Name"
                      value={formData.billing_address.full_name}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          billing_address: {
                            ...formData.billing_address,
                            full_name: e.target.value,
                          },
                        })
                      }
                      required
                    />
                    <Input
                      label="Phone Number"
                      type="tel"
                      value={formData.billing_address.phone}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          billing_address: {
                            ...formData.billing_address,
                            phone: e.target.value,
                          },
                        })
                      }
                      required
                    />
                  </div>
                  {/* Additional billing address fields... */}
                </div>
              )}
            </Card>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card padding="lg" className="lg:sticky lg:top-24">
              <h2 className="text-lg sm:text-xl font-semibold text-charcoal mb-4 sm:mb-6">
                Order Summary
              </h2>

              <div className="space-y-3 sm:space-y-4 mb-4 sm:mb-6">
                {cart.items.map((item) => (
                  <div key={item.id} className="flex gap-2 sm:gap-3">
                    <div className="text-xs sm:text-sm flex-1">
                      <p className="font-medium text-charcoal">{item.product_name}</p>
                      {item.variant_name && (
                        <p className="text-gray-500">{item.variant_name}</p>
                      )}
                      <p className="text-gray-600">Qty: {item.quantity}</p>
                    </div>
                    <div className="text-xs sm:text-sm font-medium text-charcoal">
                      {formatPrice(item.unit_price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-200 pt-3 sm:pt-4 space-y-2 sm:space-y-3 mb-4 sm:mb-6">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-medium">
                    {shipping === 0 ? (
                      <span className="text-green-600">FREE</span>
                    ) : (
                      formatPrice(shipping)
                    )}
                  </span>
                </div>
                {tax > 0 && (
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="text-gray-600">Tax</span>
                    <span className="font-medium">{formatPrice(tax)}</span>
                  </div>
                )}
                <div className="border-t border-gray-200 pt-2 sm:pt-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-charcoal text-sm sm:text-base">Total</span>
                    <span className="text-xl sm:text-2xl font-bold text-brand-blue">
                      {formatPrice(total)}
                    </span>
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                isLoading={isProcessing}
                disabled={isProcessing}
              >
                <Lock className="w-5 h-5 mr-2" />
                Pay {formatPrice(total)}
              </Button>

              <div className="mt-6 text-center">
                <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                  <CreditCard className="w-4 h-4" />
                  Secured by Razorpay
                </div>
              </div>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
