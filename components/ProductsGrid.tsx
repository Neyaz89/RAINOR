'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Spinner from '@/components/ui/Spinner';
import { createClient } from '@/lib/supabase/client';
import { ProductWithDetails } from '@/types';
import { formatPrice, calculateDiscountPercentage } from '@/lib/utils';
import { getPrimaryImage, getSecondaryImage } from '@/lib/product-images';
import { useCart } from '@/lib/cart/context';
import { Heart, Star } from 'lucide-react';

interface ProductsGridProps {
  limit?: number;
  categorySlug?: string;
}

export default function ProductsGrid({ limit = 8, categorySlug }: ProductsGridProps) {
  const [products, setProducts] = useState<ProductWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hoveredProduct, setHoveredProduct] = useState<string | null>(null);
  const [addingToCart, setAddingToCart] = useState<string | null>(null);
  const [wishlist, setWishlist] = useState<Set<string>>(new Set());
  const { addToCart } = useCart();
  const supabase = createClient();

  useEffect(() => {
    fetchProducts();
  }, [limit, categorySlug]);

  const fetchProducts = async () => {
    setIsLoading(true);
    
    try {
      let query = supabase
        .from('products')
        .select(`
          *,
          category:categories(id, name, slug)
        `)
        .eq('is_published', true)
        .order('created_at', { ascending: false });

      if (categorySlug) {
        query = query.eq('category.slug', categorySlug);
      }

      if (limit) {
        query = query.limit(limit);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching products:', error);
      }

      if (data) {
        setProducts(data as any);
      }
    } catch (err) {
      console.error('Exception fetching products:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddToCart = async (e: React.MouseEvent, productId: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    setAddingToCart(productId);
    try {
      await addToCart(productId, null, 1);
      // Toast is already shown by cart context
    } catch (error) {
      console.error('Failed to add to cart:', error);
    } finally {
      setAddingToCart(null);
    }
  };

  const toggleWishlist = (e: React.MouseEvent, productId: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    const newWishlist = new Set(wishlist);
    if (newWishlist.has(productId)) {
      newWishlist.delete(productId);
    } else {
      newWishlist.add(productId);
    }
    setWishlist(newWishlist);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">No products found</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {products.map((product) => {
        const currentPrice = product.price || 0;
        const originalPrice = product.original_price || null;
        const discount = originalPrice && originalPrice > currentPrice
          ? calculateDiscountPercentage(originalPrice, currentPrice)
          : 0;

        const primaryImage = getPrimaryImage(product.slug);
        const secondaryImage = getSecondaryImage(product.slug);
        const isHovered = hoveredProduct === product.id;
        const isAdding = addingToCart === product.id;
        const isInWishlist = wishlist.has(product.id);

        return (
          <div
            key={product.id}
            onMouseEnter={() => setHoveredProduct(product.id)}
            onMouseLeave={() => setHoveredProduct(null)}
            className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group relative"
          >
            <Link href={`/products/${product.slug}`}>
              {/* Top Badge */}
              {product.is_featured && (
                <div className="absolute top-0 left-0 z-20">
                  <div className="bg-royal-blue text-white text-xs font-bold px-3 py-1 rounded-br-lg">
                    Best seller
                  </div>
                </div>
              )}
              
              {discount > 0 && !product.is_featured && (
                <div className="absolute top-0 left-0 z-20">
                  <div className="bg-cosmic-red text-white text-xs font-bold px-3 py-1 rounded-br-lg">
                    {discount}% OFF
                  </div>
                </div>
              )}

              {/* Wishlist Heart */}
              <button
                onClick={(e) => toggleWishlist(e, product.id)}
                className="absolute top-3 right-3 z-20 w-8 h-8 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-all"
              >
                <Heart 
                  className={`w-4 h-4 transition-all ${
                    isInWishlist 
                      ? 'fill-cosmic-red text-cosmic-red' 
                      : 'text-gray-400'
                  }`}
                />
              </button>

              {/* Image Container */}
              <div className="relative bg-gradient-to-br from-gray-50 to-white px-8 py-12">
                <div className="relative aspect-square">
                  <Image
                    src={primaryImage}
                    alt={product.name}
                    fill
                    className="object-contain transition-all duration-300"
                    style={{ 
                      opacity: isHovered ? 0 : 1,
                      transform: isHovered ? 'scale(0.9)' : 'scale(1)'
                    }}
                  />
                  <Image
                    src={secondaryImage}
                    alt={product.name}
                    fill
                    className="object-contain transition-all duration-300"
                    style={{ 
                      opacity: isHovered ? 1 : 0,
                      transform: isHovered ? 'scale(1)' : 'scale(0.9)'
                    }}
                  />
                </div>
              </div>

              {/* Product Info */}
              <div className="px-5 pb-5">
                {/* Rating */}
                <div className="flex items-center gap-1 mb-2">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm font-semibold text-gray-900">4.8</span>
                </div>

                {/* Product Name */}
                <h3 className="text-base font-bold text-gray-900 mb-1 line-clamp-1">
                  {product.name}
                </h3>

                {/* Description */}
                <p className="text-xs text-gray-600 mb-3 line-clamp-2 h-8">
                  {product.description || 'Premium charging solution'}
                </p>

                {/* Price & Button Row */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-black text-gray-900">
                      {formatPrice(currentPrice)}
                    </span>
                    {originalPrice && originalPrice > currentPrice && (
                      <span className="text-sm text-gray-400 line-through">
                        {formatPrice(originalPrice)}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={(e) => handleAddToCart(e, product.id)}
                    disabled={isAdding}
                    className="bg-royal-blue hover:bg-brand-blue-600 text-white text-xs font-bold px-4 py-1.5 rounded-full transition-all disabled:opacity-50 whitespace-nowrap"
                  >
                    {isAdding ? 'Adding...' : 'Add to Cart'}
                  </button>
                </div>
              </div>
            </Link>
          </div>
        );
      })}
    </div>
  );
}
