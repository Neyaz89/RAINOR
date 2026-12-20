import Image from 'next/image';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import ProductsGrid from '@/components/ProductsGrid';
import { Shield, Zap, Award, Truck, ArrowRight } from 'lucide-react';
import { warrantyConfig } from '@/config/warranty';
import HeroCarousel from '@/components/HeroCarousel';

export default function HomePage() {
  return (
    <main className="bg-white">
      {/* HERO CAROUSEL SECTION */}
      <HeroCarousel />

      {/* POPULAR CATEGORIES - Clean Grid */}
      <section className="py-8 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="text-center mb-8">
            <h2 className="text-xs font-semibold text-royal-blue tracking-wider uppercase mb-2">Popular Categories</h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { name: 'Adaptors', img: '/assets/Adaptors/45W/1.png', link: '/products?category=adaptors' },
              { name: 'Cables', img: '/assets/Cables/C to C/1795672757273.png', link: '/products?category=cables' },
              { name: '25W Chargers', img: '/assets/Adaptors/25W/1.png', link: '/products?category=adaptors' },
              { name: '65W Chargers', img: '/assets/Adaptors/65W/1st.png', link: '/products?category=adaptors' },
            ].map((cat, i) => (
              <Link key={i} href={cat.link} className="group h-full">
                <div className="bg-white rounded-xl overflow-hidden hover:shadow-xl transition-all h-full flex flex-col border-2 border-gray-200 hover:border-royal-blue">
                  {/* Fixed height image container */}
                  <div className="relative w-full" style={{ paddingBottom: '100%' }}>
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-white flex items-center justify-center p-6">
                      <Image 
                        src={cat.img} 
                        alt={cat.name} 
                        width={200} 
                        height={200} 
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform" 
                      />
                    </div>
                  </div>
                  {/* Fixed height text container */}
                  <div className="p-4 text-center h-16 flex items-center justify-center border-t border-gray-100">
                    <h3 className="text-sm font-semibold text-gray-900 group-hover:text-royal-blue transition-colors line-clamp-2">
                      {cat.name}
                    </h3>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS GRID */}
      <section className="py-12 lg:py-16 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="mb-8">
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-900">Featured Products</h2>
          </div>

          <ProductsGrid limit={8} />

          <div className="text-center mt-10">
            <Link href="/products">
              <Button 
                variant="outline"
                size="lg"
                className="px-8 py-3 border-2 border-royal-blue text-royal-blue hover:bg-royal-blue hover:text-white font-medium transition-all"
              >
                View All Products
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE RAINOR - Redesigned */}
      <section className="py-16 lg:py-24 bg-gradient-to-br from-blue-50/40 via-gray-50 to-blue-100/30 relative overflow-hidden">
        {/* Background decorative elements - Large R watermark */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-10">
          <div className="absolute top-10 left-10 text-[500px] font-black text-royal-blue/20">R</div>
        </div>

        {/* Curved red/blue wave at bottom */}
        <div className="absolute bottom-0 left-0 w-full h-32 pointer-events-none z-0">
          <svg viewBox="0 0 1440 120" className="w-full h-full" preserveAspectRatio="none">
            <path fill="#dc2626" d="M0,0 C480,120 960,120 1440,0 L1440,120 L0,120 Z" opacity="1"></path>
            <path fill="#1e40af" d="M0,30 C480,100 960,100 1440,30 L1440,120 L0,120 Z" opacity="1"></path>
          </svg>
        </div>

        <div className="container mx-auto px-4 lg:px-6 xl:px-8 max-w-[1400px] relative z-10">
          {/* Header */}
          <div className="text-center mb-12 lg:mb-16">
            <div className="inline-block mb-6">
              <div className="flex items-center gap-3">
                <div className="h-[2px] w-12 bg-cosmic-red"></div>
                <span className="text-sm font-bold tracking-widest text-royal-blue uppercase">
                  WHY CHOOSE US
                </span>
                <div className="h-[2px] w-12 bg-cosmic-red"></div>
              </div>
            </div>
            
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
              The <span className="text-royal-blue">RAINOR</span> Advantage
            </h2>
            <p className="text-base lg:text-lg text-gray-700 max-w-3xl mx-auto leading-relaxed">
              Experience premium quality charging solutions backed by<br className="hidden sm:block" />
              industry-leading warranty and support.
            </p>
          </div>

          {/* Features Cards with proper z-index */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16 relative z-20">
            {[
              { 
                icon: Shield, 
                title: '6-Month Warranty', 
                desc: 'Quality warranty coverage on all products',
                iconBg: 'bg-blue-50',
                iconColor: 'text-royal-blue',
                borderColor: 'border-b-royal-blue'
              },
              { 
                icon: Zap, 
                title: 'GaN Technology', 
                desc: 'Next-gen charging efficiency with compact design',
                iconBg: 'bg-blue-50',
                iconColor: 'text-royal-blue',
                borderColor: 'border-b-cosmic-red'
              },
              { 
                icon: Award, 
                title: 'Certified Quality', 
                desc: 'CE, FCC, RoHS certified products',
                iconBg: 'bg-blue-50',
                iconColor: 'text-royal-blue',
                borderColor: 'border-b-royal-blue'
              },
              { 
                icon: Truck, 
                title: 'Free Shipping', 
                desc: 'On all orders above ₹999 across India',
                iconBg: 'bg-blue-50',
                iconColor: 'text-royal-blue',
                borderColor: 'border-b-cosmic-red'
              },
            ].map((feature, i) => (
              <div 
                key={i} 
                className={`group bg-white/80 backdrop-blur-sm rounded-3xl p-6 lg:p-8 hover:bg-white transition-all duration-300 border-b-4 ${feature.borderColor} shadow-lg hover:shadow-2xl hover:-translate-y-1`}
              >
                {/* Icon container */}
                <div className={`w-16 h-16 lg:w-20 lg:h-20 ${feature.iconBg} rounded-2xl flex items-center justify-center mx-auto mb-5 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className={`w-8 h-8 lg:w-10 lg:h-10 ${feature.iconColor}`} strokeWidth={2} />
                </div>
                
                {/* Text content */}
                <h3 className="font-bold text-lg lg:text-xl text-gray-900 mb-3 text-center">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed text-sm text-center">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Trust Statistics Bar with proper z-index */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 lg:p-8 border border-gray-200 relative z-20 mb-20">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 divide-x-0 lg:divide-x divide-y-2 lg:divide-y-0 divide-gray-200">
              {[
                { icon: '👥', label: '50,000+', sublabel: 'Happy Customers', color: 'text-royal-blue' },
                { icon: '⭐', label: '99.8%', sublabel: 'Satisfaction Rate', color: 'text-royal-blue' },
                { icon: '🎧', label: '24/7', sublabel: 'Customer Support', color: 'text-royal-blue' },
                { icon: '👍', label: '100%', sublabel: 'Genuine Products', color: 'text-royal-blue' },
              ].map((stat, i) => (
                <div key={i} className="text-center pt-6 lg:pt-0 first:pt-0 lg:px-4">
                  <div className="text-3xl mb-2">{stat.icon}</div>
                  <div className={`text-3xl lg:text-4xl font-black ${stat.color} mb-1`}>
                    {stat.label}
                  </div>
                  <div className="text-xs lg:text-sm text-gray-700 font-semibold uppercase tracking-wide">
                    {stat.sublabel}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
