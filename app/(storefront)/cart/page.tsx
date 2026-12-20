'use client';

import Image from 'next/image';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Spinner from '@/components/ui/Spinner';
import { useCart } from '@/lib/cart/context';
import { formatPrice } from '@/lib/utils';
import { getPrimaryImage } from '@/lib/product-images';
import { Trash2, ShoppingBag, ArrowLeft, ArrowRight, Shield, Truck } from 'lucide-react';
import { useState } from 'react';

export default function CartPage() {
  const { cart, isLoading, updateQuantity, removeFromCart } = useCart();
  const [couponCode, setCouponCode] = useState('');

  const subtotal = cart.subtotal;
  const shipping = subtotal >= 999 ? 0 : 99;
  const total = subtotal + shipping;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="w-12 h-12 text-gray-400" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-3">
              Your cart is empty
            </h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Looks like you haven't added anything to your cart yet. Start shopping to fill it up!
            </p>
            <Link href="/products">
              <Button size="lg" className="bg-royal-blue hover:bg-brand-blue-600 text-white px-8">
                <ArrowLeft className="w-5 h-5 mr-2" />
                Continue Shopping
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Shopping Cart</h1>
          <p className="text-sm sm:text-base text-gray-600">
            {cart.items.length} {cart.items.length === 1 ? 'item' : 'items'} in your cart
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.items.map((item) => {
              const productImage = getPrimaryImage(item.product_slug || '');
              
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow p-4 sm:p-6"
                >
                  <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
                    {/* Product Image */}
                    <div className="w-24 h-24 sm:w-28 sm:h-28 mx-auto sm:mx-0 bg-gradient-to-br from-gray-50 to-white rounded-lg overflow-hidden flex-shrink-0 border border-gray-100">
                      <Image
                        src={productImage}
                        alt={item.product_name}
                        width={112}
                        height={112}
                        className="object-contain w-full h-full p-3"
                      />
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-2 mb-2">
                        <Link
                          href={`/products/${item.product_slug}`}
                          className="font-bold text-gray-900 hover:text-royal-blue transition-colors block text-base sm:text-lg"
                        >
                          {item.product_name}
                        </Link>
                        {/* Remove Button - Mobile Position */}
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="sm:hidden w-8 h-8 rounded-full hover:bg-red-50 flex items-center justify-center text-gray-400 hover:text-cosmic-red transition-all flex-shrink-0"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      {item.variant_name && (
                        <p className="text-xs sm:text-sm text-gray-600 mb-3">
                          Variant: {item.variant_name}
                        </p>
                      )}
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                        <p className="text-xl sm:text-2xl font-black text-gray-900">
                          {formatPrice(item.unit_price)}
                        </p>
                        
                        {/* Quantity Controls */}
                        <div className="flex items-center border-2 border-gray-200 rounded-lg overflow-hidden w-fit">
                          <button
                            onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                            className="px-3 sm:px-4 py-2 hover:bg-gray-50 transition-colors font-semibold text-gray-700"
                          >
                            -
                          </button>
                          <span className="px-4 sm:px-5 py-2 border-x-2 border-gray-200 font-bold text-gray-900 min-w-[3rem] sm:min-w-[4rem] text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="px-3 sm:px-4 py-2 hover:bg-gray-50 transition-colors font-semibold text-gray-700"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Remove Button - Desktop Position */}
                    <div className="hidden sm:flex flex-col items-end">
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="w-10 h-10 rounded-full hover:bg-red-50 flex items-center justify-center text-gray-400 hover:text-cosmic-red transition-all"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Continue Shopping Link */}
            <Link
              href="/products"
              className="inline-flex items-center gap-2 text-royal-blue hover:text-brand-blue-600 transition-colors font-semibold"
            >
              <ArrowLeft className="w-4 h-4" />
              Continue Shopping
            </Link>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 lg:sticky lg:top-24">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6">Order Summary</h2>

              <div className="space-y-4 mb-6">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-bold text-gray-900">
                    {formatPrice(subtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-bold text-gray-900">
                    {shipping === 0 ? (
                      <span className="text-green-600">FREE</span>
                    ) : (
                      formatPrice(shipping)
                    )}
                  </span>
                </div>
                {shipping > 0 && (
                  <p className="text-sm text-gray-500 bg-green-50 p-3 rounded-lg">
                    💡 Add {formatPrice(999 - subtotal)} more for free shipping
                  </p>
                )}
                <div className="border-t-2 border-gray-200 pt-4">
                  <div className="flex items-center justify-between text-lg">
                    <span className="font-bold text-gray-900">Total</span>
                    <span className="text-2xl font-black text-royal-blue">
                      {formatPrice(total)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Coupon */}
              <div className="mb-6">
                <label className="text-sm font-semibold text-gray-900 mb-2 block">
                  Have a coupon?
                </label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter coupon code"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1"
                  />
                  <Button 
                    variant="outline" 
                    className="border-2 border-royal-blue text-royal-blue hover:bg-royal-blue hover:text-white font-semibold"
                  >
                    Apply
                  </Button>
                </div>
              </div>

              {/* Checkout Button */}
              <Link href="/checkout">
                <Button 
                  size="lg" 
                  fullWidth
                  className="bg-royal-blue hover:bg-brand-blue-600 text-white font-bold mb-6"
                >
                  Proceed to Checkout
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>

              {/* Trust Badges */}
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-10 h-10 bg-royal-blue/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <Shield className="w-5 h-5 text-royal-blue" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">Secure Checkout</p>
                    <p className="text-xs text-gray-600">SSL encrypted payment</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-10 h-10 bg-royal-blue/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <Truck className="w-5 h-5 text-royal-blue" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">Fast Delivery</p>
                    <p className="text-xs text-gray-600">Free shipping on ₹999+</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
