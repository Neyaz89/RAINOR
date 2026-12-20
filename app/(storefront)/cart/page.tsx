'use client';

import Image from 'next/image';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Spinner from '@/components/ui/Spinner';
import { useCart } from '@/lib/cart/context';
import { formatPrice } from '@/lib/utils';
import { getPrimaryImage } from '@/lib/product-images';
import { Trash2, ShoppingBag, ArrowLeft, ArrowRight, Shield, Truck, Package, ChevronRight } from 'lucide-react';
import { useState } from 'react';

export default function CartPage() {
  const { cart, isLoading, updateQuantity, removeFromCart } = useCart();
  const [couponCode, setCouponCode] = useState('');

  const subtotal = cart.subtotal;
  const shipping = subtotal >= 999 ? 0 : 99;
  const discount = 0; // Apply discount logic here
  const total = subtotal + shipping - discount;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl shadow-sm p-8 sm:p-12 text-center">
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="w-10 h-10 sm:w-12 sm:h-12 text-gray-400" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
              Your cart is empty
            </h2>
            <p className="text-sm sm:text-base text-gray-600 mb-8 max-w-md mx-auto">
              Looks like you haven't added anything to your cart yet. Start shopping to fill it up!
            </p>
            <Link href="/products">
              <Button size="lg" className="bg-gradient-to-r from-royal-blue to-blue-600 hover:from-blue-600 hover:to-royal-blue text-white px-8 shadow-lg hover:shadow-xl transition-all">
                <ShoppingBag className="w-5 h-5 mr-2" />
                Start Shopping
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-6 sm:py-8 lg:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-sm sm:text-base text-gray-600 hover:text-royal-blue transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Continue Shopping
          </Link>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
            Shopping Cart ({cart.items.length})
          </h1>
          <p className="text-sm sm:text-base text-gray-600">
            Review your items and checkout
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.items.map((item) => {
              const productImage = getPrimaryImage(item.product_slug || '');
              
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all p-4 sm:p-6 group"
                >
                  <div className="flex gap-4 sm:gap-6">
                    {/* Product Image */}
                    <div className="relative w-20 h-20 sm:w-28 sm:h-28 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl sm:rounded-2xl overflow-hidden flex-shrink-0 ring-1 ring-gray-100">
                      <Image
                        src={productImage}
                        alt={item.product_name}
                        fill
                        className="object-contain p-2 sm:p-3 group-hover:scale-110 transition-transform duration-300"
                      />
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-2 mb-2">
                        <div className="flex-1 min-w-0">
                          <Link
                            href={`/products/${item.product_slug}`}
                            className="font-bold text-gray-900 hover:text-royal-blue transition-colors block mb-1 text-sm sm:text-base lg:text-lg line-clamp-2"
                          >
                            {item.product_name}
                          </Link>
                          {item.variant_name && (
                            <p className="text-xs sm:text-sm text-gray-500">
                              {item.variant_name}
                            </p>
                          )}
                        </div>
                        
                        {/* Remove Button */}
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="p-2 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-600 transition-all flex-shrink-0"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                        </button>
                      </div>

                      {/* Price and Quantity */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mt-3 sm:mt-4">
                        <div className="text-xl sm:text-2xl font-black text-gray-900">
                          {formatPrice(item.unit_price)}
                        </div>
                        
                        {/* Quantity Controls */}
                        <div className="flex items-center gap-3">
                          <span className="text-xs sm:text-sm text-gray-500 font-medium">Qty:</span>
                          <div className="flex items-center bg-gray-100 rounded-lg overflow-hidden">
                            <button
                              onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                              className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center hover:bg-gray-200 transition-colors font-bold text-gray-700"
                            >
                              −
                            </button>
                            <span className="w-10 sm:w-12 h-8 sm:h-10 flex items-center justify-center font-bold text-gray-900 text-sm sm:text-base">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center hover:bg-gray-200 transition-colors font-bold text-gray-700"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-gradient-to-br from-royal-blue via-brand-blue to-royal-blue rounded-2xl sm:rounded-3xl shadow-xl p-6 sm:p-8 lg:sticky lg:top-24 text-white">
              <h2 className="text-xl sm:text-2xl font-bold mb-6">Order Summary</h2>

              {/* Summary Details */}
              <div className="space-y-4 mb-6">
                <div className="flex items-center justify-between text-sm sm:text-base">
                  <span className="text-blue-100">Subtotal</span>
                  <span className="font-semibold">
                    {formatPrice(subtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm sm:text-base">
                  <span className="text-blue-100">Delivery</span>
                  <span className="font-semibold">
                    {shipping === 0 ? (
                      <span className="text-green-300">FREE</span>
                    ) : (
                      formatPrice(shipping)
                    )}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex items-center justify-between text-sm sm:text-base">
                    <span className="text-blue-100">Discount</span>
                    <span className="font-semibold text-green-300">
                      -{formatPrice(discount)}
                    </span>
                  </div>
                )}
                
                {shipping > 0 && (
                  <div className="bg-green-400/10 border border-green-300/30 rounded-lg p-3">
                    <p className="text-xs sm:text-sm text-green-300">
                      💡 Add {formatPrice(999 - subtotal)} more for FREE shipping
                    </p>
                  </div>
                )}

                <div className="border-t border-blue-300/30 pt-4">
                  <div className="flex items-center justify-between text-lg sm:text-xl">
                    <span className="font-bold">Total</span>
                    <span className="text-2xl sm:text-3xl font-black">
                      {formatPrice(total)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Checkout Button */}
              <Link href="/checkout">
                <button className="w-full bg-gradient-to-r from-cosmic-red via-red-600 to-cosmic-red hover:from-red-600 hover:via-cosmic-red hover:to-red-600 text-white font-bold py-3 sm:py-4 px-6 rounded-xl sm:rounded-2xl mb-6 shadow-lg hover:shadow-xl transition-all transform hover:scale-[1.02] flex items-center justify-center gap-2 text-sm sm:text-base">
                  Checkout
                  <ArrowRight className="w-5 h-5" />
                </button>
              </Link>

              {/* Trust Badges */}
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-xs sm:text-sm">
                  <Shield className="w-5 h-5 flex-shrink-0 text-green-300" />
                  <span className="text-blue-100">Secure checkout</span>
                </div>
                <div className="flex items-center gap-3 text-xs sm:text-sm">
                  <Truck className="w-5 h-5 flex-shrink-0 text-blue-300" />
                  <span className="text-blue-100">Less shipping cost</span>
                </div>
                <div className="flex items-center gap-3 text-xs sm:text-sm">
                  <Package className="w-5 h-5 flex-shrink-0 text-purple-300" />
                  <span className="text-blue-100">Easy return system</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
