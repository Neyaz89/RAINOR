'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Spinner from '@/components/ui/Spinner';
import { useToast } from '@/components/ui/Toast';
import { useCart } from '@/lib/cart/context';
import { createClient } from '@/lib/supabase/client';
import { ProductWithDetails } from '@/types';
import { formatPrice, calculateDiscountPercentage } from '@/lib/utils';
import { getProductImages } from '@/lib/product-images';
import ProductSpecifications from '@/components/ProductSpecifications';
import { ShoppingCart, Heart, Shield, Truck, ArrowLeft, Star, Check } from 'lucide-react';

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [product, setProduct] = useState<ProductWithDetails | null>(null);
  const [similarProducts, setSimilarProducts] = useState<ProductWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [hoveredProduct, setHoveredProduct] = useState<string | null>(null);
  const [isMainImageHovered, setIsMainImageHovered] = useState(false);
  const { showToast } = useToast();
  const { addToCart } = useCart();
  const supabase = createClient();

  useEffect(() => {
    fetchProduct();
  }, [slug]);

  const fetchProduct = async () => {
    setIsLoading(true);
    
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        category:categories(id, name, slug),
        variants:product_variants(id, name, sku, price, compare_at_price, stock_quantity, is_available, attributes)
      `)
      .eq('slug', slug)
      .eq('is_published', true)
      .single();

    if (!error && data) {
      console.log('Product loaded:', {
        name: data.name,
        price: data.price,
        base_price: data.base_price,
        original_price: data.original_price,
        compare_at_price: data.compare_at_price
      });
      setProduct(data as any);
      if (data.variants && data.variants.length > 0) {
        setSelectedVariant(data.variants[0].id);
      }
      
      // Fetch similar products from same category
      if (data.category_id) {
        const { data: similar } = await supabase
          .from('products')
          .select(`
            *,
            category:categories(id, name, slug)
          `)
          .eq('category_id', data.category_id)
          .eq('is_published', true)
          .neq('id', data.id)
          .limit(4);
        
        if (similar) {
          setSimilarProducts(similar as any);
        }
      }
    }
    
    setIsLoading(false);
  };

  const handleAddToCart = async () => {
    if (!product) return;
    
    setIsAddingToCart(true);
    try {
      await addToCart(product.id, selectedVariant, quantity);
      setQuantity(1); // Reset quantity after adding
    } catch (error) {
      // Error handling is done in cart context
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleAddToWishlist = () => {
    showToast({
      type: 'success',
      message: 'Added to wishlist!',
      description: `${product?.name} has been added to your wishlist.`,
    });
  };

  if (isLoading) {
    return (
      <div className="container-custom section">
        <div className="flex items-center justify-center min-h-[400px]">
          <Spinner size="lg" label="Loading product..." />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-custom section">
        <Card padding="lg">
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-charcoal mb-2">
              Product Not Found
            </h2>
            <p className="text-gray-600 mb-6">
              The product you're looking for doesn't exist or has been removed.
            </p>
            <Link href="/products">
              <Button variant="primary">Browse All Products</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const discount = (product as any).original_price && (product as any).price
    ? calculateDiscountPercentage((product as any).original_price, (product as any).price)
    : ((product as any).compare_at_price && (product as any).base_price 
      ? calculateDiscountPercentage((product as any).compare_at_price, (product as any).base_price)
      : 0);

  // Get local images from assets folder
  const localImages = getProductImages((product as any).slug);

  const currentVariant = (product as any).variants?.find((v: any) => v.id === selectedVariant);
  
  // Use product price first, only use variant price if product has no price set
  const currentPrice = (product as any).price || currentVariant?.price || (product as any).base_price || 0;
  const originalPrice = (product as any).original_price || (product as any).compare_at_price || null;
  
  console.log('Price display:', {
    currentPrice,
    originalPrice,
    productPrice: (product as any).price,
    variantPrice: currentVariant?.price,
    productBasePrice: (product as any).base_price,
  });
  
  const inStock = currentVariant
    ? (currentVariant as any).is_available && (currentVariant as any).stock_quantity > 0
    : true;

  return (
    <div className="container-custom section px-4 sm:px-6">
      <Link
        href="/products"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-brand-blue mb-4 sm:mb-6 transition-colors text-sm sm:text-base"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Products
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12">
        {/* Images */}
        <div>
          <div className="lg:sticky lg:top-24">
            {/* 3D Tilted Card Effect */}
            <div 
              className="relative mb-3 sm:mb-4 cursor-pointer perspective-1000"
              onMouseEnter={() => setIsMainImageHovered(true)}
              onMouseLeave={() => setIsMainImageHovered(false)}
              style={{
                perspective: '1200px',
              }}
            >
              <div 
                className="aspect-square bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl sm:rounded-2xl overflow-hidden relative transition-all duration-700 ease-out"
                style={{
                  transform: isMainImageHovered 
                    ? 'rotateX(-8deg) rotateY(12deg) scale(1.02)' 
                    : 'rotateX(0deg) rotateY(0deg) scale(1)',
                  transformStyle: 'preserve-3d',
                  boxShadow: isMainImageHovered
                    ? '0 40px 80px -20px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(0, 0, 0, 0.05)'
                    : '0 20px 40px -10px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(0, 0, 0, 0.05)',
                }}
              >
                
                <div 
                  className="relative w-full h-full transition-all duration-700 ease-out"
                  style={{
                    transform: isMainImageHovered ? 'scale(1.08)' : 'scale(1)',
                    transformStyle: 'preserve-3d',
                  }}
                >
                  {/* Currently Selected Image */}
                  <div 
                    className="absolute inset-0 w-full h-full transition-opacity duration-500"
                    style={{ opacity: isMainImageHovered ? 0 : 1 }}
                  >
                    <Image
                      src={localImages[selectedImage]}
                      alt={product.name}
                      width={600}
                      height={600}
                      className="object-contain w-full h-full p-8"
                      priority
                      quality={90}
                    />
                  </div>
                  {/* Next Image (shows on hover) */}
                  {localImages.length > 1 && (
                    <div 
                      className="absolute inset-0 w-full h-full transition-opacity duration-500"
                      style={{ opacity: isMainImageHovered ? 1 : 0 }}
                    >
                      <Image
                        src={localImages[(selectedImage + 1) % localImages.length]}
                        alt={product.name}
                        width={600}
                        height={600}
                        className="object-contain w-full h-full p-8"
                        priority
                        quality={90}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {localImages.length > 1 && (
              <div className="grid grid-cols-5 gap-3">
                {localImages.slice(0, 5).map((imageUrl, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl overflow-hidden border-2 transition-all duration-300 hover:scale-105 ${
                      selectedImage === index
                        ? 'border-brand-blue shadow-lg'
                        : 'border-transparent hover:border-gray-300 hover:shadow-md'
                    }`}
                    style={{
                      transform: selectedImage === index ? 'translateY(-2px)' : 'translateY(0)',
                      boxShadow: selectedImage === index 
                        ? '0 10px 20px -5px rgba(0, 71, 171, 0.3)' 
                        : undefined,
                    }}
                  >
                    <Image
                      src={imageUrl}
                      alt={`${product.name} - Image ${index + 1}`}
                      width={100}
                      height={100}
                      className="object-contain w-full h-full p-2 transition-transform duration-300 hover:scale-110"
                      priority={index < 3}
                      quality={85}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Details */}
        <div>
          <div className="mb-4">
            <Badge variant="info">{product.category?.name}</Badge>
            {product.is_featured && (
              <Badge variant="success" className="ml-2">
                Featured
              </Badge>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-charcoal mb-3 sm:mb-4">
            {product.name}
          </h1>

          <div className="flex items-center gap-2 mb-4 sm:mb-6">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 sm:w-5 sm:h-5 ${
                    i < 4 ? 'text-yellow-400 fill-current' : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
            <span className="text-xs sm:text-sm text-gray-600">(0 reviews)</span>
          </div>

          <div className="flex flex-wrap items-baseline gap-2 sm:gap-3 mb-4 sm:mb-6">
            <span className="text-3xl sm:text-4xl font-bold text-brand-blue">
              {formatPrice(currentPrice)}
            </span>
            {originalPrice && originalPrice > currentPrice && (
              <>
                <span className="text-lg sm:text-xl text-gray-500 line-through">
                  {formatPrice(originalPrice)}
                </span>
                <Badge variant="error">{discount}% OFF</Badge>
              </>
            )}
          </div>

          {(product as any).description && (
            <div className="prose prose-sm max-w-none mb-6">
              <p className="text-gray-600">{(product as any).description}</p>
            </div>
          )}

          {/* Variants */}
          {(product as any).variants && (product as any).variants.length > 0 && (
            <div className="mb-6">
              <label className="label">Select Variant</label>
              <div className="flex flex-wrap gap-3">
                {(product as any).variants.map((variant: any) => (
                  <button
                    key={variant.id}
                    onClick={() => setSelectedVariant(variant.id)}
                    disabled={!variant.is_available || variant.stock_quantity === 0}
                    className={`px-4 py-2 rounded-full border-2 transition-all font-semibold ${
                      selectedVariant === variant.id
                        ? 'border-coral-orange bg-coral-orange text-white'
                        : 'border-gray-200 hover:border-coral-orange'
                    } ${
                      !variant.is_available || variant.stock_quantity === 0
                        ? 'opacity-50 cursor-not-allowed'
                        : ''
                    }`}
                  >
                    {variant.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="mb-6">
            <label className="label">Quantity</label>
            <div className="flex items-center gap-4">
              <div className="flex items-center bg-warm-beige border border-gray-200 rounded-full overflow-hidden">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-2 hover:bg-coral-orange hover:text-white transition-colors font-bold"
                  disabled={!inStock}
                >
                  -
                </button>
                <span className="px-6 py-2 border-x border-gray-200 font-semibold">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-4 py-2 hover:bg-coral-orange hover:text-white transition-colors font-bold"
                  disabled={!inStock}
                >
                  +
                </button>
              </div>
              {inStock ? (
                <Badge variant="success">In Stock</Badge>
              ) : (
                <Badge variant="error">Out of Stock</Badge>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-6 sm:mb-8">
            <Button
              variant="primary"
              size="lg"
              className="flex-1 text-sm sm:text-base bg-gradient-to-r from-coral-orange to-deep-orange hover:from-deep-orange hover:to-coral-orange shadow-lg"
              onClick={handleAddToCart}
              disabled={!inStock || isAddingToCart}
              isLoading={isAddingToCart}
            >
              <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
              Add to Cart
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={handleAddToWishlist}
              className="sm:w-auto border-2 border-coral-orange text-coral-orange hover:bg-coral-orange hover:text-white"
            >
              <Heart className="w-4 h-4 sm:w-5 sm:h-5" />
            </Button>
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div className="flex items-start gap-2 sm:gap-3 p-3 sm:p-4 bg-white rounded-xl border border-gray-100">
              <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-coral-orange flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-sm sm:text-base text-charcoal mb-1">
                  Warranty Included
                </h4>
                <p className="text-xs sm:text-sm text-gray-600">
                  6 months warranty on adapters
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2 sm:gap-3 p-3 sm:p-4 bg-white rounded-xl border border-gray-100">
              <Truck className="w-4 h-4 sm:w-5 sm:h-5 text-coral-orange flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-sm sm:text-base text-charcoal mb-1">
                  Free Shipping
                </h4>
                <p className="text-xs sm:text-sm text-gray-600">
                  On orders above ₹999
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Specifications */}
      {product.specifications && Object.keys(product.specifications).length > 0 && (
        <Card className="mt-12 bg-white border border-gray-100" padding="lg">
          <h2 className="text-2xl font-bold text-charcoal mb-6">
            Specifications
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(product.specifications as Record<string, string>).map(
              ([key, value]) => (
                <div key={key} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-coral-orange flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-medium text-charcoal">{key}:</span>{' '}
                    <span className="text-gray-600">{value}</span>
                  </div>
                </div>
              )
            )}
          </div>
        </Card>
      )}

      {/* Detailed Technical Specifications */}
      <div className="mt-12">
        <ProductSpecifications productSlug={product.slug} productName={product.name} />
      </div>

      {/* Similar Products */}
      {similarProducts.length > 0 && (
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-charcoal mb-6">
            Similar Products
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {similarProducts.map((item) => {
              const itemLocalImages = getProductImages(item.slug);
              const primaryImage = itemLocalImages[0];
              const secondaryImage = itemLocalImages[1] || primaryImage;
              const itemPrice = item.price || item.base_price || 0;
              const itemOriginalPrice = item.original_price || item.compare_at_price || null;
              const itemDiscount = itemOriginalPrice && itemPrice
                ? calculateDiscountPercentage(itemOriginalPrice, itemPrice)
                : 0;
              
              const isItemHovered = hoveredProduct === item.id;
              
              return (
                <div
                  key={item.id}
                  onMouseEnter={() => setHoveredProduct(item.id)}
                  onMouseLeave={() => setHoveredProduct(null)}
                  className="group block"
                  style={{
                    transform: isItemHovered ? 'translateY(-8px)' : 'translateY(0)',
                    transition: 'all 0.5s ease-out',
                  }}
                >
                  <Card hover className="h-full overflow-hidden bg-white border border-gray-100">
                    <div 
                      className="aspect-square bg-gradient-to-br from-warm-cream to-warm-beige rounded-lg overflow-hidden mb-4 relative"
                      style={{
                        boxShadow: isItemHovered 
                          ? '0 20px 40px -10px rgba(0, 0, 0, 0.2)' 
                          : '0 2px 8px rgba(0, 0, 0, 0.08)',
                        transition: 'all 0.5s ease-out',
                      }}
                    >
                      <div
                        className="relative w-full h-full transition-all duration-500 ease-out"
                        style={{
                          transform: isItemHovered ? 'scale(1.1) rotateZ(2deg)' : 'scale(1) rotateZ(0deg)'
                        }}
                      >
                        {/* First Image */}
                        <div
                          className="absolute inset-0 w-full h-full transition-opacity duration-300"
                          style={{ opacity: isItemHovered ? 0 : 1 }}
                        >
                          <Image
                            src={primaryImage}
                            alt={item.name}
                            width={300}
                            height={300}
                            className="object-contain w-full h-full p-6"
                            loading="lazy"
                            quality={85}
                          />
                        </div>
                        {/* Second Image (shows on hover) */}
                        <div
                          className="absolute inset-0 w-full h-full transition-opacity duration-300"
                          style={{ opacity: isItemHovered ? 1 : 0 }}
                        >
                          <Image
                            src={secondaryImage}
                            alt={item.name}
                            width={300}
                            height={300}
                            className="object-contain w-full h-full p-6"
                            loading="lazy"
                            quality={85}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-charcoal mb-2 group-hover:text-coral-orange transition-colors line-clamp-2 min-h-[48px]">
                        {item.name}
                      </h3>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-baseline gap-2">
                          <span className="text-lg font-bold text-charcoal">
                            {formatPrice(itemPrice)}
                          </span>
                          {itemOriginalPrice && itemOriginalPrice > itemPrice && (
                            <span className="text-sm text-gray-500 line-through">
                              {formatPrice(itemOriginalPrice)}
                            </span>
                          )}
                        </div>
                        {itemDiscount > 0 && (
                          <span className="text-xs font-semibold text-red-600">
                            {itemDiscount}% OFF
                          </span>
                        )}
                      </div>
                      <Link href={`/products/${item.slug}`}>
                        <button className="w-full py-2 px-4 bg-gradient-to-r from-coral-orange to-deep-orange text-white text-sm font-semibold rounded-full hover:shadow-lg transition-all">
                          View Details
                        </button>
                      </Link>
                    </div>
                  </Card>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
