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
    '/assets/Cables/4 in 1/1.png',
    '/assets/Cables/4 in 1/2.png',
    '/assets/Cables/4 in 1/3.png',
    '/assets/Cables/4 in 1/4.png',
    '/assets/Cables/4 in 1/5.png',
  ],
  
  // USB-C to USB-C
  'rainor-usb-c-to-usb-c-cable-2m': [
    '/assets/Cables/C to C/1.png',
    '/assets/Cables/C to C/2.png',
    '/assets/Cables/C to C/3.png',
    '/assets/Cables/C to C/4.png',
    '/assets/Cables/C to C/5.png',
  ],
  
  // USB-C to Lightning
  'rainor-usb-c-to-lightning-cable-2m': [
    '/assets/Cables/C to Lightning/1.png',
    '/assets/Cables/C to Lightning/2.png',
    '/assets/Cables/C to Lightning/3.png',
    '/assets/Cables/C to Lightning/4.png',
  ],
  
  // USB-A to USB-C
  'rainor-usb-a-to-usb-c-cable-2m': [
    '/assets/Cables/USB A to C/1.png',
    '/assets/Cables/USB A to C/2.png',
    '/assets/Cables/USB A to C/3.png',
    '/assets/Cables/USB A to C/4.png',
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
