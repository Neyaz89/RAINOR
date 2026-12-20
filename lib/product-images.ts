// Local product image mappings
// Maps product slugs to their local asset paths

export const productImageMap: Record<string, string[]> = {
  // 25W Charger
  'rainor-25w-fast-charger': [
    '/assets/Adaptors/25W/1.png',
    '/assets/Adaptors/25W/2.png',
    '/assets/Adaptors/25W/3.png',
    '/assets/Adaptors/25W/4.jpg',
    '/assets/Adaptors/25W/5.jpg',
  ],
  
  // 45W Charger
  'rainor-45w-gan-fast-charger': [
    '/assets/Adaptors/45W/1.png',
    '/assets/Adaptors/45W/2.png',
    '/assets/Adaptors/45W/3.png',
    '/assets/Adaptors/45W/4.png',
    '/assets/Adaptors/45W/5.png',
  ],
  
  // 65W Charger
  'rainor-65w-gan-ultra-charger': [
    '/assets/Adaptors/65W/1st.png',
    '/assets/Adaptors/65W/2.png',
    '/assets/Adaptors/65W/3.png',
    '/assets/Adaptors/65W/4.jpg',
    '/assets/Adaptors/65W/5.png',
  ],
  
  // 65W Dual Port
  'rainor-65w-dual-port-gan-charger': [
    '/assets/Adaptors/65W DUAL PORT/1.jpg',
    '/assets/Adaptors/65W DUAL PORT/2.jpg',
    '/assets/Adaptors/65W DUAL PORT/3.jpg',
    '/assets/Adaptors/65W DUAL PORT/4.jpg',
    '/assets/Adaptors/65W DUAL PORT/1795335698761.jpg',
  ],
  
  // 80W Charger
  'rainor-80w-gan-pro-charger': [
    '/assets/Adaptors/80W/1.png',
    '/assets/Adaptors/80W/2.jpg',
    '/assets/Adaptors/80W/3.jpg',
    '/assets/Adaptors/80W/4.jpg',
    '/assets/Adaptors/80W/5.jpg',
  ],
  
  // 4-in-1 Cable
  'rainor-4-in-1-multi-cable': [
    '/assets/Cables/4 in 1/1795672516247.png',
    '/assets/Cables/4 in 1/1795672571752.png',
    '/assets/Cables/4 in 1/1795672642548.png',
    '/assets/Cables/4 in 1/1795672697211.png',
    '/assets/Cables/4 in 1/1795674098919.png',
  ],
  
  // USB-C to USB-C
  'rainor-usb-c-to-usb-c-cable-2m': [
    '/assets/Cables/C to C/1795672757273.png',
    '/assets/Cables/C to C/1795672906670.png',
    '/assets/Cables/C to C/1795672998778.png',
    '/assets/Cables/C to C/1795673279139.png',
    '/assets/Cables/C to C/1795673285512.png',
  ],
  
  // USB-C to Lightning
  'rainor-usb-c-to-lightning-cable-2m': [
    '/assets/Cables/C to Lightning/1795674151605.png',
    '/assets/Cables/C to Lightning/1795674309637.png',
    '/assets/Cables/C to Lightning/1795674354702.png',
    '/assets/Cables/C to Lightning/1795674411746.png',
  ],
  
  // USB-A to USB-C
  'rainor-usb-a-to-usb-c-cable-2m': [
    '/assets/Cables/USB A to C/1795673392093.png',
    '/assets/Cables/USB A to C/1795673472419.png',
    '/assets/Cables/USB A to C/1795673569087.png',
    '/assets/Cables/USB A to C/1795673966043.png',
  ],
};

// Get images for a product by slug
export function getProductImages(slug: string): string[] {
  return productImageMap[slug] || ['/assets/logo.png'];
}

// Get primary image (first image)
export function getPrimaryImage(slug: string): string {
  const images = getProductImages(slug);
  return images[0] || '/assets/logo.png';
}

// Get secondary image (second image for hover effect)
export function getSecondaryImage(slug: string): string {
  const images = getProductImages(slug);
  return images[1] || images[0] || '/assets/logo.png';
}
