'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Spinner from '@/components/ui/Spinner';
import { useAuth } from '@/lib/auth/context';
import { useCart } from '@/lib/cart/context';
import { useToast } from '@/components/ui/Toast';
import { createClient } from '@/lib/supabase/client';
import { Product } from '@/types';
import { formatPrice } from '@/lib/utils';
import { Heart, ShoppingCart, Trash2, X } from 'lucide-react';

interface WishlistItem {
  id: string;
  user_id: string;
  product_id: string;
  created_at: string;
  product: Product;
}

function WishlistPageContent() {
  const { user } = useAuth();
  const { addItem } = useCart();
  const { showToast } = useToast();
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [removingIds, setRemovingIds] = useState<Set<string>>(new Set());
  const supabase = createClient();

  useEffect(() => {
    if (user) {
      fetchWishlist();
    }
  }, [user]);

  const fetchWishlist = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('wishlist')
      .select(`
        *,
        product:products(*)
      `)
      .eq('user_id', user!.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setWishlist(data as any);
    }
    setIsLoading(false);
  };

  const handleRemoveFromWishlist = async (wishlistItemId: string, productName: string) => {
    setRemovingIds((prev) => new Set(prev).add(wishlistItemId));

    try {
      const { error } = await supabase
        .from('wishlist')
        .delete()
        .eq('id', wishlistItemId);

      if (error) throw error;

      setWishlist((prev) => prev.filter((item) => item.id !== wishlistItemId));

      showToast({
        type: 'success',
        message: 'Removed from wishlist',
        description: `${productName} has been removed from your wishlist.`,
      });
    } catch (error) {
      showToast({
        type: 'error',
        message: 'Failed to remove item',
        description: (error as Error).message,
      });
    } finally {
      setRemovingIds((prev) => {
        const newSet = new Set(prev);
        newSet.delete(wishlistItemId);
        return newSet;
      });
    }
  };

  const handleAddToCart = async (product: Product, wishlistItemId: string) => {
    try {
      // Get the first available variant or use product price
      const variant = product.variants?.[0];
      
      await addItem({
        product_id: product.id,
        variant_id: variant?.id || null,
        quantity: 1,
      });

      // Optionally remove from wishlist after adding to cart
      await handleRemoveFromWishlist(wishlistItemId, product.name);

      showToast({
        type: 'success',
        message: 'Added to cart',
        description: `${product.name} has been added to your cart.`,
      });
    } catch (error) {
      showToast({
        type: 'error',
        message: 'Failed to add to cart',
        description: (error as Error).message,
      });
    }
  };

  if (isLoading) {
    return (
      <div className="container-custom section">
        <div className="flex items-center justify-center min-h-[400px]">
          <Spinner size="lg" label="Loading wishlist..." />
        </div>
      </div>
    );
  }

  return (
    <div className="container-custom section">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-charcoal mb-2">
            My Wishlist
          </h1>
          <p className="text-gray-600">
            {wishlist.length} {wishlist.length === 1 ? 'item' : 'items'} saved for later
          </p>
        </div>

        {wishlist.length === 0 ? (
          <Card padding="lg">
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Heart className="w-10 h-10 text-gray-400" />
              </div>
              <h2 className="text-2xl font-bold text-charcoal mb-3">
                Your wishlist is empty
              </h2>
              <p className="text-gray-600 mb-8 max-w-md mx-auto">
                Save items you love to your wishlist so you can easily find them later.
              </p>
              <Link href="/products">
                <Button variant="primary" size="lg">
                  Start Shopping
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlist.map((item) => {
              const product = item.product;
              const firstImage = product.images?.[0];
              const hasDiscount = product.compare_at_price && product.compare_at_price > product.price;

              return (
                <Card key={item.id} className="group relative overflow-hidden">
                  {/* Remove Button */}
                  <button
                    onClick={() => handleRemoveFromWishlist(item.id, product.name)}
                    disabled={removingIds.has(item.id)}
                    className="absolute top-3 right-3 z-10 w-8 h-8 bg-white rounded-full shadow-md flex items-center justify-center hover:bg-red-50 transition-colors disabled:opacity-50"
                    aria-label="Remove from wishlist"
                  >
                    {removingIds.has(item.id) ? (
                      <Spinner size="sm" />
                    ) : (
                      <X className="w-4 h-4 text-red-600" />
                    )}
                  </button>

                  <Link href={`/products/${product.slug}`} className="block">
                    {/* Product Image */}
                    <div className="relative aspect-square bg-gray-100 overflow-hidden">
                      {firstImage ? (
                        <Image
                          src={firstImage}
                          alt={product.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-16 h-16 text-gray-300" />
                        </div>
                      )}
                      {hasDiscount && (
                        <div className="absolute top-3 left-3">
                          <Badge variant="error">
                            {Math.round(((product.compare_at_price! - product.price) / product.compare_at_price!) * 100)}% OFF
                          </Badge>
                        </div>
                      )}
                      {!product.is_active && (
                        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                          <Badge variant="default">Unavailable</Badge>
                        </div>
                      )}
                    </div>

                    {/* Product Info */}
                    <div className="p-4">
                      <h3 className="font-semibold text-charcoal mb-2 group-hover:text-brand-blue transition-colors">
                        {product.name}
                      </h3>
                      <div className="flex items-baseline gap-2 mb-3">
                        <span className="text-xl font-bold text-brand-blue">
                          {formatPrice(product.price)}
                        </span>
                        {hasDiscount && (
                          <span className="text-sm text-gray-500 line-through">
                            {formatPrice(product.compare_at_price!)}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>

                  {/* Add to Cart Button */}
                  <div className="p-4 pt-0">
                    <Button
                      variant="primary"
                      fullWidth
                      size="sm"
                      onClick={() => handleAddToCart(product, item.id)}
                      disabled={!product.is_active || removingIds.has(item.id)}
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Add to Cart
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function WishlistPage() {
  return (
    <ProtectedRoute>
      <WishlistPageContent />
    </ProtectedRoute>
  );
}
