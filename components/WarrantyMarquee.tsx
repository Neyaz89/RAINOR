'use client';

import { Shield } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { warrantyConfig } from '@/config/warranty';

interface WarrantyMarqueeProps {
  warrantyPeriod?: string;
  message?: string;
  backgroundColor?: string;
  textColor?: string;
}

export default function WarrantyMarquee({
  warrantyPeriod = warrantyConfig.period,
  message = warrantyConfig.message,
  backgroundColor = warrantyConfig.marquee.backgroundColor,
  textColor = warrantyConfig.marquee.textColor,
}: WarrantyMarqueeProps) {
  const marqueeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (prefersReducedMotion && marqueeRef.current) {
      // Disable animation for users who prefer reduced motion
      marqueeRef.current.style.animation = 'none';
    }
  }, []);

  const fullMessage = `${warrantyPeriod} WARRANTY | ${message}`;

  return (
    <div 
      className="warranty-marquee-wrapper"
      role="banner"
      aria-label="Warranty information"
    >
      <div className="container mx-auto px-4 lg:px-8 xl:px-12 max-w-[1200px]">
        <div 
          className="warranty-marquee-container overflow-hidden relative rounded-lg"
          style={{ backgroundColor }}
        >
          {/* Premium gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent pointer-events-none"></div>
          
          <div 
            ref={marqueeRef}
            className="warranty-marquee-content flex items-center gap-16 py-3 whitespace-nowrap relative z-10"
            style={{ color: textColor }}
          >
        {/* Repeat content 3 times for seamless loop */}
        {[...Array(3)].map((_, index) => (
          <div key={index} className="flex items-center gap-4 text-sm">
            <div className="warranty-shield-icon flex-shrink-0">
              <Shield className="w-5 h-5" aria-hidden="true" />
            </div>
            <span className="flex items-center gap-2">
              <strong className="warranty-highlight font-black text-base tracking-wide">
                {warrantyPeriod} WARRANTY
              </strong>
              <span className="hidden sm:inline text-white/80">|</span>
              <span className="hidden sm:inline font-normal text-white/90">{message}</span>
            </span>
          </div>
        ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        .warranty-marquee-container {
          position: relative;
          width: 100%;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.15);
        }

        .warranty-marquee-content {
          display: inline-flex;
          animation: scroll 60s linear infinite;
        }

        /* Premium shiny text effect for warranty highlight */
        .warranty-highlight {
          background: linear-gradient(
            135deg,
            #ffffff 0%,
            #e0f2ff 25%,
            #ffffff 50%,
            #e0f2ff 75%,
            #ffffff 100%
          );
          background-size: 200% 200%;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmer 3s ease-in-out infinite;
          text-shadow: 0 0 20px rgba(255, 255, 255, 0.5);
          filter: drop-shadow(0 0 8px rgba(255, 255, 255, 0.3));
        }

        /* Animated shield icon */
        .warranty-shield-icon {
          animation: pulse-glow 2s ease-in-out infinite;
          filter: drop-shadow(0 0 6px rgba(255, 255, 255, 0.4));
        }

        @keyframes shimmer {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }

        @keyframes pulse-glow {
          0%, 100% {
            filter: drop-shadow(0 0 6px rgba(255, 255, 255, 0.4));
            transform: scale(1);
          }
          50% {
            filter: drop-shadow(0 0 12px rgba(255, 255, 255, 0.6));
            transform: scale(1.05);
          }
        }

        @keyframes scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-33.333%);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .warranty-marquee-content,
          .warranty-highlight,
          .warranty-shield-icon {
            animation: none;
          }
        }

        /* Faster on mobile for shorter viewport */
        @media (max-width: 640px) {
          .warranty-marquee-content {
            animation: scroll 30s linear infinite;
          }
        }

        /* Pause animation on hover for accessibility */
        .warranty-marquee-container:hover .warranty-marquee-content {
          animation-play-state: paused;
        }

        .warranty-marquee-container:hover .warranty-highlight,
        .warranty-marquee-container:hover .warranty-shield-icon {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
}
