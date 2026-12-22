'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import ProductsGrid from '@/components/ProductsGrid';
import { Shield, Zap, Award, Truck, ArrowRight, Star } from 'lucide-react';
import { warrantyConfig } from '@/config/warranty';
import { useCart } from '@/lib/cart/context';
import { createClient } from '@/lib/supabase/client';
import { getPrimaryImage } from '@/lib/product-images';

export default function HomePage() {
  const { addToCart } = useCart();
  const [addingToCart, setAddingToCart] = useState<string | null>(null);
  const [trendingProducts, setTrendingProducts] = useState<any[]>([]);
  const supabase = createClient();

  useEffect(() => {
    fetchTrendingProducts();
  }, []);

  const fetchTrendingProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('id, name, slug, price, original_price')
        .in('slug', [
          'rainor-65w-gan-ultra-charger',
          'rainor-45w-gan-fast-charger',
          'rainor-usb-c-to-usb-c-cable-2m'
        ])
        .eq('is_published', true)
        .limit(3);

      if (data) {
        setTrendingProducts(data);
      }
    } catch (err) {
      console.error('Error fetching trending products:', err);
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

  return (
    <main className="bg-red-tint">
      {/* HERO SECTION - Matching Reference Design */}
      <section className="relative bg-red-tint overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl py-8 sm:py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center">
            {/* Left Content */}
            <div className="space-y-6 lg:space-y-8 z-10">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold text-charcoal leading-tight">
                Elevate Your
                <br />
                <span className="text-brand-blue">Mobile</span> Experience
              </h1>
              <p className="text-gray-600 text-base sm:text-lg max-w-lg leading-relaxed">
                Premium charging solutions with cutting-edge technology. Fast, safe, and reliable power for all your devices.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Link href="/products">
                  <button className="bg-brand-blue hover:bg-brand-red text-white font-bold px-8 py-3.5 rounded-lg transition-all shadow-lg hover:shadow-xl">
                    Shop Now
                  </button>
                </Link>
              </div>
            </div>

            {/* Right Image - Reduced height to match image */}
            <div className="relative h-[300px] sm:h-[350px] lg:h-[400px]">
              {/* Product Image */}
              <div className="relative w-full h-full">
                <Image
                  src="/assets/Adaptors/65W/2.png"
                  alt="RAINOR Premium Charger"
                  fill
                  className="object-contain drop-shadow-2xl"
                  priority
                />
              </div>

              {/* Rating Badge */}
              <div className="absolute bottom-4 left-4 sm:left-8 bg-white px-4 py-3 rounded-xl shadow-xl z-20">
                <div className="flex items-center gap-2 mb-1">
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <span className="font-bold text-charcoal text-lg">4.9</span>
                </div>
                <p className="text-xs text-gray-600">50k+ Reviews</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRENDING PRODUCTS - 2 Cards per Row on Mobile */}
      <section className="py-8 lg:py-12 bg-red-tint">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          {/* Info Card - Full width on mobile */}
          <div className="bg-brand-red rounded-3xl p-6 lg:p-8 text-white flex flex-col justify-between min-h-[180px] lg:min-h-[280px] mb-6">
            <div>
              <h2 className="text-xl lg:text-3xl font-bold mb-3">Our Trending Products</h2>
              <p className="text-orange-50 text-sm mb-4 lg:mb-6">
                Discover our most popular charging solutions loved by customers
              </p>
            </div>
            <Link href="/products">
              <button className="bg-white hover:bg-orange-50 text-brand-blue font-bold px-6 py-2.5 rounded-lg transition-all w-full sm:w-auto flex items-center justify-center gap-2">
                View All
                <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
          </div>

          {/* Product Cards - 2 per row on mobile, 3 per row on desktop */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
            {trendingProducts.map((product) => {
              const primaryImage = getPrimaryImage(product.slug);
              const isAdding = addingToCart === product.id;
              
              return (
                <div key={product.id} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-gray-100">
                  {/* Image Section */}
                  <div className="relative bg-gradient-to-br from-gray-50 to-white w-full h-32 sm:h-36 lg:h-40">
                    <Image
                      src={primaryImage}
                      alt={product.name}
                      fill
                      className="object-contain p-3 lg:p-4"
                    />
                  </div>
                  
                  {/* Content Section */}
                  <div className="p-3 lg:p-4">
                    <h3 className="font-bold text-xs sm:text-sm lg:text-base text-charcoal mb-2 line-clamp-2 min-h-[32px] sm:min-h-[40px]">{product.name}</h3>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                      <span className="text-base sm:text-lg lg:text-xl font-black text-charcoal">₹{product.price}</span>
                      <button 
                        onClick={(e) => handleAddToCart(e, product.id)}
                        disabled={isAdding}
                        className="w-full sm:w-auto bg-brand-blue hover:bg-brand-red text-white text-xs font-bold px-3 lg:px-4 py-1.5 rounded-lg transition-all disabled:opacity-50 whitespace-nowrap text-center"
                      >
                        {isAdding ? 'Adding...' : 'Add to Cart'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SHOP BY CATEGORY - Redesigned Layout */}
      <section className="py-12 lg:py-16 bg-red-tint">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold text-charcoal mb-2">
                Shop Product by <span className="text-brand-blue">Category</span>
              </h2>
            </div>
            <Link href="/products">
              <button className="hidden sm:flex items-center gap-2 bg-brand-blue hover:bg-brand-red text-white font-bold px-6 py-2.5 rounded-lg transition-all">
                See All
                <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Large Card 1 - Adapters */}
            <div className="bg-white rounded-3xl p-8 shadow-sm hover:shadow-xl transition-all border border-gray-100">
              <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-charcoal mb-3">Chargers & Adapters</h3>
                  <p className="text-gray-600 text-sm mb-4">
                    Fast charging solutions with GaN technology for all your devices. Premium quality guaranteed.
                  </p>
                  <Link href="/products?category=adaptors">
                    <button className="bg-brand-blue hover:bg-brand-red text-white font-bold px-6 py-2.5 rounded-lg transition-all">
                      Shop Now
                    </button>
                  </Link>
                </div>
                <div className="relative w-56 h-56">
                  <Image
                    src="/assets/Adaptors/65W/1st.png"
                    alt="Chargers & Adapters"
                    fill
                    className="object-contain"
                  />
                </div>
              </div>
            </div>

            {/* Large Card 2 - Cables */}
            <div className="bg-white rounded-3xl p-8 shadow-sm hover:shadow-xl transition-all border border-gray-100">
              <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-charcoal mb-3">Premium Data Cables</h3>
                  <p className="text-gray-600 text-sm mb-4">
                    High-speed charging and data transfer cables built to last. Durable and reliable.
                  </p>
                  <Link href="/products?category=cables">
                    <button className="bg-brand-blue hover:bg-brand-red text-white font-bold px-6 py-2.5 rounded-lg transition-all">
                      Shop Now
                    </button>
                  </Link>
                </div>
                <div className="relative w-56 h-56">
                  <Image
                    src="/assets/Cables/C to C/1.png"
                    alt="Premium Data Cables"
                    fill
                    className="object-contain"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Small Cards Row - Coming Soon */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Coming Soon - AirPods */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 relative overflow-hidden">
              <div className="absolute top-4 right-4">
                <span className="bg-brand-red text-white text-xs font-bold px-3 py-1 rounded-full">
                  Coming Soon
                </span>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="relative w-32 h-32 mb-4 opacity-50">
                  <Image
                    src="/assets/Cables/C to Lightning/1.png"
                    alt="AirPods - Coming Soon"
                    fill
                    className="object-contain"
                  />
                </div>
                <h3 className="text-xl font-bold text-charcoal mb-2">Awesome AirPods</h3>
                <p className="text-gray-500 text-sm mb-4">
                  Premium wireless earbuds with exceptional sound quality
                </p>
                <button disabled className="bg-gray-300 text-gray-500 font-bold px-6 py-2 rounded-lg cursor-not-allowed">
                  Coming Soon
                </button>
              </div>
            </div>

            {/* Coming Soon - Smart Watches */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 relative overflow-hidden">
              <div className="absolute top-4 right-4">
                <span className="bg-brand-red text-white text-xs font-bold px-3 py-1 rounded-full">
                  Coming Soon
                </span>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="relative w-32 h-32 mb-4 opacity-50">
                  <Image
                    src="/assets/Adaptors/45W/1.png"
                    alt="Smart Watches - Coming Soon"
                    fill
                    className="object-contain"
                  />
                </div>
                <h3 className="text-xl font-bold text-charcoal mb-2">Smart Watches</h3>
                <p className="text-gray-500 text-sm mb-4">
                  Advanced wearable technology for your active lifestyle
                </p>
                <button disabled className="bg-gray-300 text-gray-500 font-bold px-6 py-2 rounded-lg cursor-not-allowed">
                  Coming Soon
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="py-12 lg:py-16 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold text-charcoal mb-2">
                Featured <span className="text-brand-blue">Products</span>
              </h2>
            </div>
            <Link href="/products">
              <button className="hidden sm:flex items-center gap-2 bg-brand-blue hover:bg-brand-red text-white font-bold px-6 py-2.5 rounded-lg transition-all">
                See All
                <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
          </div>

          <ProductsGrid limit={4} />
        </div>
      </section>

      {/* CUSTOMER REVIEWS */}
      <section className="py-12 lg:py-16 bg-white relative overflow-hidden">
        {/* Background Image - Adapter - Clean positioning for mobile and desktop */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="relative w-full h-full">
            {/* Mobile: Smaller, more subtle */}
            <div className="lg:hidden relative w-full h-full opacity-30">
              <Image
                src="/assets/Adaptors/65W/2.png"
                alt="Background"
                fill
                className="object-contain scale-75"
              />
            </div>
            {/* Desktop: Larger, 50% opacity */}
            <div className="hidden lg:block relative w-full h-full max-w-7xl mx-auto opacity-50">
              <Image
                src="/assets/Adaptors/65W/2.png"
                alt="Background"
                fill
                className="object-contain"
              />
            </div>
          </div>
        </div>
        
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl relative z-10">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold text-charcoal mb-2">
                Our Clients <span className="text-brand-blue">Reviews</span>
              </h2>
            </div>
            <Link href="/products">
              <button className="hidden sm:flex items-center gap-2 bg-brand-blue hover:bg-brand-red text-white font-bold px-6 py-2.5 rounded-lg transition-all">
                See All
                <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: 'Ravi Kumar',
                review: 'The 65W charger is amazing! Charges my laptop super fast. Best purchase ever. Highly recommend RAINOR products to everyone.',
                rating: 5,
                image: '/assets/logo.png'
              },
              {
                name: 'Priya Sharma',
                review: 'Excellent quality cables. Very durable and fast charging. Great value for money. Will definitely buy again from RAINOR.',
                rating: 5,
                image: '/assets/logo.png'
              },
              {
                name: 'Amit Patel',
                review: 'Outstanding customer service and premium quality products. The build quality is top-notch. Five stars!',
                rating: 5,
                image: '/assets/logo.png'
              },
            ].map((review, i) => (
              <div key={i} className="bg-red-tint rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all border border-gray-100">
                <div className="flex items-center gap-1 mb-3">
                  {[...Array(review.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-700 text-sm mb-4 leading-relaxed">
                  "{review.review}"
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden">
                    <Image
                      src={review.image}
                      alt={review.name}
                      width={40}
                      height={40}
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-bold text-charcoal text-sm">{review.name}</p>
                    <p className="text-xs text-gray-500">Verified Buyer</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE RAINOR */}
      <section className="py-16 lg:py-20 bg-red-tint relative overflow-hidden">
        <div className="container mx-auto px-4 lg:px-6 xl:px-8 max-w-7xl relative z-10">
          {/* Features Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-12">
            {[
              { 
                icon: Shield, 
                title: '6-Month Warranty',
                desc: 'Quality warranty coverage',
              },
              { 
                icon: Zap, 
                title: 'GaN Technology',
                desc: 'Next-gen charging',
              },
              { 
                icon: Award, 
                title: 'Certified Quality',
                desc: 'CE, FCC, RoHS certified',
              },
              { 
                icon: Truck, 
                title: 'Free Shipping',
                desc: 'On orders above ₹999',
              },
            ].map((feature, i) => (
              <div 
                key={i} 
                className="bg-white rounded-2xl p-4 lg:p-6 hover:shadow-xl transition-all border border-gray-100 text-center"
              >
                <div className="w-12 h-12 lg:w-16 lg:h-16 bg-brand-red rounded-xl flex items-center justify-center mx-auto mb-3 shadow-lg">
                  <feature.icon className="w-6 h-6 lg:w-8 lg:h-8 text-white" strokeWidth={2} />
                </div>
                <h3 className="font-bold text-sm lg:text-base text-charcoal mb-1">
                  {feature.title}
                </h3>
                <p className="text-gray-600 text-xs leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* NEWSLETTER SECTION */}
      <section className="py-12 bg-charcoal">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-white">
              <h3 className="text-2xl lg:text-3xl font-bold mb-2">Subscribe Our Newsletter</h3>
              <p className="text-gray-300 text-sm">Get the latest updates on new products and upcoming sales</p>
            </div>
            <div className="flex gap-3 w-full md:w-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 md:w-64 px-4 py-3 rounded-lg bg-white text-charcoal focus:outline-none focus:ring-2 focus:ring-brand-blue"
              />
              <button className="bg-brand-blue hover:bg-brand-red text-white font-bold px-6 py-3 rounded-lg transition-all whitespace-nowrap">
                Subscribe
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
