/**
 * Warranty Configuration
 * 
 * Update this file to change warranty terms across the entire website.
 * This ensures consistency in warranty messaging throughout the platform.
 */

export const warrantyConfig = {
  // Warranty period (displayed in marquee and throughout site)
  period: '6 MONTHS',
  
  // Full warranty message
  message: 'If your RAINOR adapter stops charging or your RAINOR cable stops working during the warranty period, without any physical damage, we will replace it with a brand-new product. Adapters: 6 months | Cables: 3 months',
  
  // Short warranty description (for feature sections)
  shortDescription: 'Quality warranty coverage on all products',
  
  // Warranty badge text
  badgeText: '6-Month Warranty',
  
  // Products covered by warranty (can be expanded)
  coveredProducts: [
    'adapters',
    'chargers',
    'cables',
  ],
  
  // Warranty terms URL (for detailed policy page)
  policyUrl: '/warranty',
  
  // Warranty registration URL
  registrationUrl: '/warranty/register',
  
  // Colors for warranty marquee
  marquee: {
    backgroundColor: '#0047AB', // Royal Blue
    textColor: '#ffffff', // White
  },
  
  // Warranty claim conditions
  conditions: {
    requiresOriginalPackaging: false,
    requiresProofOfPurchase: true,
    excludesPhysicalDamage: true,
    excludesWaterDamage: true,
    oneTimeReplacement: true,
  },
};

/**
 * Helper function to check if a product is covered by warranty
 */
export function isProductCovered(productCategory: string): boolean {
  return warrantyConfig.coveredProducts.includes(productCategory.toLowerCase());
}

/**
 * Helper function to get warranty display text
 */
export function getWarrantyText(type: 'full' | 'short' | 'badge' = 'short'): string {
  switch (type) {
    case 'full':
      return `${warrantyConfig.period} WARRANTY | ${warrantyConfig.message}`;
    case 'badge':
      return warrantyConfig.badgeText;
    case 'short':
    default:
      return warrantyConfig.shortDescription;
  }
}
