// Different animation styles for product image hover effects

export type AnimationType = 
  | 'flip' 
  | 'zoom-out' 
  | 'zoom-in'
  | 'slide-left'
  | 'slide-right'
  | 'fade'
  | 'rotate-flip'
  | 'scale-fade';

// Get a random animation type
export function getRandomAnimation(): AnimationType {
  const animations: AnimationType[] = [
    'flip',
    'zoom-out',
    'zoom-in',
    'slide-left',
    'slide-right',
    'fade',
    'rotate-flip',
    'scale-fade'
  ];
  return animations[Math.floor(Math.random() * animations.length)];
}

// Get animation styles for a specific type
export function getAnimationStyles(
  animationType: AnimationType,
  isHovered: boolean
): {
  container: React.CSSProperties;
  wrapper: React.CSSProperties;
  front: React.CSSProperties;
  back: React.CSSProperties;
} {
  switch (animationType) {
    case 'flip':
      return {
        container: { perspective: '1000px' },
        wrapper: {
          transformStyle: 'preserve-3d',
          transform: isHovered ? 'rotateY(180deg)' : 'rotateY(0deg)',
          transition: 'transform 0.7s ease-out'
        },
        front: { backfaceVisibility: 'hidden' },
        back: { backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }
      };

    case 'zoom-out':
      return {
        container: {},
        wrapper: {
          transform: isHovered ? 'scale(0.85)' : 'scale(1)',
          transition: 'transform 0.5s ease-out'
        },
        front: { 
          opacity: isHovered ? 0 : 1,
          transition: 'opacity 0.3s ease-out'
        },
        back: { 
          opacity: isHovered ? 1 : 0,
          transition: 'opacity 0.3s ease-out 0.2s'
        }
      };

    case 'zoom-in':
      return {
        container: {},
        wrapper: {
          transform: isHovered ? 'scale(1.15)' : 'scale(1)',
          transition: 'transform 0.5s ease-out'
        },
        front: { 
          opacity: isHovered ? 0 : 1,
          transition: 'opacity 0.3s ease-out'
        },
        back: { 
          opacity: isHovered ? 1 : 0,
          transition: 'opacity 0.3s ease-out 0.2s'
        }
      };

    case 'slide-left':
      return {
        container: { overflow: 'hidden' },
        wrapper: {
          transform: isHovered ? 'translateX(-100%)' : 'translateX(0)',
          transition: 'transform 0.6s ease-out'
        },
        front: {},
        back: { 
          transform: 'translateX(100%)',
          transition: 'transform 0.6s ease-out'
        }
      };

    case 'slide-right':
      return {
        container: { overflow: 'hidden' },
        wrapper: {
          transform: isHovered ? 'translateX(100%)' : 'translateX(0)',
          transition: 'transform 0.6s ease-out'
        },
        front: {},
        back: { 
          transform: 'translateX(-100%)',
          transition: 'transform 0.6s ease-out'
        }
      };

    case 'fade':
      return {
        container: {},
        wrapper: {},
        front: { 
          opacity: isHovered ? 0 : 1,
          transition: 'opacity 0.5s ease-out'
        },
        back: { 
          opacity: isHovered ? 1 : 0,
          transition: 'opacity 0.5s ease-out'
        }
      };

    case 'rotate-flip':
      return {
        container: { perspective: '1000px' },
        wrapper: {
          transformStyle: 'preserve-3d',
          transform: isHovered ? 'rotateX(180deg) scale(0.9)' : 'rotateX(0deg) scale(1)',
          transition: 'transform 0.7s ease-out'
        },
        front: { backfaceVisibility: 'hidden' },
        back: { backfaceVisibility: 'hidden', transform: 'rotateX(180deg)' }
      };

    case 'scale-fade':
      return {
        container: {},
        wrapper: {
          transform: isHovered ? 'scale(1.1) rotate(5deg)' : 'scale(1) rotate(0deg)',
          transition: 'transform 0.6s ease-out'
        },
        front: { 
          opacity: isHovered ? 0 : 1,
          transition: 'opacity 0.4s ease-out'
        },
        back: { 
          opacity: isHovered ? 1 : 0,
          transition: 'opacity 0.4s ease-out 0.2s'
        }
      };

    default:
      return {
        container: {},
        wrapper: {},
        front: {},
        back: {}
      };
  }
}

// Assign consistent animation to a product based on its ID
export function getProductAnimation(productId: string): AnimationType {
  // Use product ID to generate consistent but seemingly random animation
  const animations: AnimationType[] = [
    'flip',
    'zoom-out',
    'zoom-in',
    'slide-left',
    'slide-right',
    'fade',
    'rotate-flip',
    'scale-fade'
  ];
  
  // Simple hash function to get consistent index from ID
  let hash = 0;
  for (let i = 0; i < productId.length; i++) {
    hash = ((hash << 5) - hash) + productId.charCodeAt(i);
    hash = hash & hash;
  }
  
  const index = Math.abs(hash) % animations.length;
  return animations[index];
}
