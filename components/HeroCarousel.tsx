'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const slides = [
  {
    id: 1,
    image: '/assets/Hero.png',
    alt: 'RAINOR Premium Charging Solutions',
  },
  {
    id: 2,
    image: '/assets/Hero1.png',
    alt: 'RAINOR Fast Charging Technology',
  },
  {
    id: 3,
    image: '/assets/Hero2.png',
    alt: 'RAINOR Mobile Accessories',
  },
];

export default function HeroCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  // Auto-slide every 5 seconds
  useEffect(() => {
    if (!isAutoPlaying) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying]);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
    setIsAutoPlaying(false);
    // Resume auto-play after 10 seconds
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  return (
    <section className="relative bg-white overflow-hidden py-4 sm:py-6 lg:py-8">
      {/* Container with same width as header */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1400px]">
        <div className="relative">
          {/* Carousel Container - Responsive Height */}
          <div className="relative h-[180px] xs:h-[220px] sm:h-[280px] md:h-[360px] lg:h-[420px] xl:h-[450px] rounded-lg sm:rounded-xl lg:rounded-2xl overflow-hidden shadow-lg sm:shadow-xl lg:shadow-2xl">
            {/* Slides */}
            {slides.map((slide, index) => (
              <div
                key={slide.id}
                className={`absolute inset-0 transition-all duration-700 ease-in-out ${
                  index === currentSlide
                    ? 'opacity-100 translate-x-0 scale-100'
                    : index < currentSlide
                    ? 'opacity-0 -translate-x-full scale-95'
                    : 'opacity-0 translate-x-full scale-95'
                }`}
              >
                <div className="relative w-full h-full">
                  <Image
                    src={slide.image}
                    alt={slide.alt}
                    fill
                    className="object-contain sm:object-cover"
                    priority={index === 0}
                    quality={90}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 1200px"
                  />
                  
                  {/* Gradient overlay for better text readability - Less prominent on mobile */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-black/10 to-transparent sm:from-black/50 sm:via-black/20"></div>
                </div>
              </div>
            ))}

            {/* Navigation Arrows - Smaller on mobile */}
            <button
              onClick={prevSlide}
              className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-10 w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-md sm:shadow-lg backdrop-blur-sm transition-all hover:scale-110 group"
              aria-label="Previous slide"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-gray-800 group-hover:text-royal-blue transition-colors" />
            </button>

            <button
              onClick={nextSlide}
              className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-10 w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-md sm:shadow-lg backdrop-blur-sm transition-all hover:scale-110 group"
              aria-label="Next slide"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-gray-800 group-hover:text-royal-blue transition-colors" />
            </button>

            {/* CTA Button on Slide - Smaller on mobile */}
            <div className="absolute bottom-4 sm:bottom-6 lg:bottom-8 left-1/2 -translate-x-1/2 z-10">
              <Link href="/products">
                <button className="px-4 py-2 sm:px-6 sm:py-2.5 lg:px-8 lg:py-3 bg-royal-blue hover:bg-blue-700 text-white text-sm sm:text-base font-semibold rounded-full shadow-lg sm:shadow-xl hover:shadow-2xl transition-all hover:scale-105 backdrop-blur-sm">
                  Shop Now
                </button>
              </Link>
            </div>
          </div>

          {/* Dot Indicators - Smaller on mobile */}
          <div className="flex justify-center gap-2 sm:gap-3 mt-3 sm:mt-4 lg:mt-6">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`transition-all duration-300 rounded-full ${
                  index === currentSlide
                    ? 'w-8 sm:w-10 lg:w-12 h-2 sm:h-2.5 lg:h-3 bg-royal-blue'
                    : 'w-2 sm:w-2.5 lg:w-3 h-2 sm:h-2.5 lg:h-3 bg-gray-300 hover:bg-gray-400'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
