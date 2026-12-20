'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import Spinner from '@/components/ui/Spinner';
import { createClient } from '@/lib/supabase/client';
import { ProductWithDetails } from '@/types';
import { formatPrice, calculateDiscountPercentage } from '@/lib/utils';
import { getPrimaryImage, getSecondaryImage } from '@/lib/product-images';
import { useCart } from '@/lib/cart/context';
import { 
  Search, 
  ShoppingCart, 
  Heart, 
  Star,
  Grid3x3,
  List,
  SlidersHorizontal,
  Zap,
  Cable,
  X
} from 'lucide-react';

function ProductsContent() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<ProductWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(
    searchParams.get('category') || 'all'
  );
  const [sortBy, setSortBy] = useState('popularity');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [priceRange, setPriceRange] = useState<[number, number]>([99, 2999]);
  const [hoveredProduct, setHoveredProduct] = useState<string | null>(null);
  const [addingToCart, setAddingToCart] = useState<string | null>(null);
  const [wishlist, setWishlist] = useState<Set<string>>(new Set());
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const { addToCart } = useCart();
  const supabase = createClient();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setIsLoading(true);
    
    try {
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          category:categories(id, name, slug)
        `)
        .eq('is_published', true);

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

  const categories = [
    { value: 'all', label: 'All Products', icon: null },
    { value: 'adaptors', label: 'Chargers & Adapters', icon: Zap },
    { value: 'cables', label: 'Data Cables', icon: Cable },
  ];

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === 'all' ||
      product.category?.slug === selectedCategory;
    const productPrice = product.price || 0;
    const matchesPrice =
      productPrice >= priceRange[0] &&
      productPrice <= priceRange[1];
    return matchesSearch && matchesCategory && matchesPrice;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case 'price_asc':
        return (a.price || 0) - (b.price || 0);
      case 'price_desc':
        return (b.price || 0) - (a.price || 0);
      case 'popularity':
      default:
        return (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0);
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8">
          
          {/* Mobile Filter Button */}
          <div className="lg:hidden">
            <button
              onClick={() => setShowMobileFilters(true)}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white rounded-lg border-2 border-gray-200 font-semibold text-gray-700 hover:border-royal-blue transition-colors"
            >
              <SlidersHorizontal className="w-5 h-5" />
              Filters & Categories
            </button>
          </div>

          {/* Mobile Filters Overlay */}
          {showMobileFilters && (
            <>
              <div 
                className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
                onClick={() => setShowMobileFilters(false)}
              />
              <div className="fixed inset-y-0 left-0 w-80 max-w-full bg-white z-50 lg:hidden overflow-y-auto">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Filters</h2>
                    <button
                      onClick={() => setShowMobileFilters(false)}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <X className="w-6 h-6 text-gray-600" />
                    </button>
                  </div>
                  
                  {/* Categories - Mobile */}
                  <div className="mb-8">
                    <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wide">
                      Shop by Category
                    </h3>
                    <div className="space-y-2">
                      {categories.map((cat) => (
                        <button
                          key={cat.value}
                          onClick={() => {
                            setSelectedCategory(cat.value);
                            setShowMobileFilters(false);
                          }}
                          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all ${
                            selectedCategory === cat.value
                              ? 'bg-royal-blue text-white shadow-md'
                              : 'text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          {cat.icon && <cat.icon className="w-5 h-5" />}
                          <span className="font-medium text-sm">{cat.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Price Filter - Mobile */}
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wide">
                      Filter by Price
                    </h3>
                    <div className="space-y-4">
                      <input
                        type="range"
                        min="99"
                        max="2999"
                        step="100"
                        value={priceRange[1]}
                        onChange={(e) => setPriceRange([99, parseInt(e.target.value)])}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-royal-blue"
                      />
                      <div className="flex items-center justify-between text-sm font-semibold text-gray-700">
                        <span>₹{priceRange[0]}</span>
                        <span>₹{priceRange[1]}</span>
                      </div>
                      <button 
                        onClick={() => setShowMobileFilters(false)}
                        className="w-full py-2 bg-royal-blue text-white rounded-lg text-sm font-semibold hover:bg-brand-blue-600 transition-colors"
                      >
                        Apply Filters
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
          
          {/* Sidebar - Desktop Only */}
          <div className="hidden lg:block lg:col-span-1">
            <div className="bg-white rounded-xl p-6 shadow-sm sticky top-24">
              {/* Categories */}
              <div className="mb-8">
                <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wide">
                  Shop by Category
                </h3>
                <div className="space-y-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.value}
                      onClick={() => setSelectedCategory(cat.value)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all ${
                        selectedCategory === cat.value
                          ? 'bg-royal-blue text-white shadow-md'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {cat.icon && <cat.icon className="w-5 h-5" />}
                      <span className="font-medium text-sm">{cat.label}</span>
                      {selectedCategory === cat.value && (
                        <span className="ml-auto text-xs">›</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Filter */}
              <div className="mb-8">
                <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wide">
                  Filter by Price
                </h3>
                <div className="space-y-4">
                  <input
                    type="range"
                    min="99"
                    max="2999"
                    step="100"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([99, parseInt(e.target.value)])}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-royal-blue"
                  />
                  <div className="flex items-center justify-between text-sm font-semibold text-gray-700">
                    <span>₹{priceRange[0]}</span>
                    <span>₹{priceRange[1]}</span>
                  </div>
                  <button className="w-full py-2 bg-royal-blue text-white rounded-lg text-sm font-semibold hover:bg-brand-blue-600 transition-colors">
                    Filter
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Header */}
            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm mb-4 sm:mb-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">Products</h1>
                  <p className="text-xs sm:text-sm text-gray-600">{sortedProducts.length} premium charging solutions</p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                  {/* Sort */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs sm:text-sm text-gray-600 font-medium whitespace-nowrap">Sort by:</span>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="flex-1 sm:flex-initial px-3 sm:px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs sm:text-sm font-medium focus:outline-none focus:border-royal-blue cursor-pointer"
                    >
                      <option value="popularity">Popularity</option>
                      <option value="price_asc">Price: Low to High</option>
                      <option value="price_desc">Price: High to Low</option>
                    </select>
                  </div>

                  {/* View Toggle - Hidden on mobile */}
                  <div className="hidden sm:flex items-center gap-1 bg-gray-50 p-1 rounded-lg">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-2 rounded transition-colors ${
                        viewMode === 'grid'
                          ? 'bg-royal-blue text-white'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      <Grid3x3 className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-2 rounded transition-colors ${
                        viewMode === 'list'
                          ? 'bg-royal-blue text-white'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      <List className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Products Grid */}
            {sortedProducts.length === 0 ? (
              <div className="bg-white rounded-xl p-8 sm:p-12 text-center shadow-sm">
                <p className="text-sm sm:text-base text-gray-500">No products found</p>
              </div>
            ) : (
              <div className={`grid gap-4 sm:gap-6 ${
                viewMode === 'grid'
                  ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'
                  : 'grid-cols-1'
              }`}>
                {sortedProducts.map((product) => {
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
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Spinner size="lg" />
      </div>
    }>
      <ProductsContent />
    </Suspense>
  );
}
