import { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://rainor.com';
const siteName = 'RAINOR';
const siteDescription =
  'Premium mobile accessories including fast chargers, USB-C cables, and power adaptors. Quality products with warranty coverage.';

export const defaultMetadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName} - Premium Mobile Accessories`,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  keywords: [
    'mobile accessories',
    'USB-C charger',
    'fast charger',
    'power adaptor',
    'mobile cables',
    'USB-C cable',
    'lightning cable',
    '45W charger',
    '65W charger',
    'phone accessories',
    'RAINOR',
  ],
  authors: [{ name: siteName }],
  creator: siteName,
  publisher: siteName,
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: siteUrl,
    siteName,
    title: `${siteName} - Premium Mobile Accessories`,
    description: siteDescription,
    images: [
      {
        url: `${siteUrl}/assets/logo.png`,
        width: 1200,
        height: 630,
        alt: siteName,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${siteName} - Premium Mobile Accessories`,
    description: siteDescription,
    images: [`${siteUrl}/assets/logo.png`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
  },
};

export function generateProductMetadata(product: {
  name: string;
  description: string;
  price: number;
  images?: string[];
  slug: string;
}): Metadata {
  return {
    title: product.name,
    description: product.description,
    keywords: [
      product.name,
      'mobile accessories',
      'phone charger',
      'USB-C',
      'fast charging',
      'RAINOR',
    ],
    openGraph: {
      type: 'website',
      title: product.name,
      description: product.description,
      url: `${siteUrl}/products/${product.slug}`,
      images: product.images?.map((image) => ({
        url: image,
        width: 800,
        height: 800,
        alt: product.name,
      })),
      siteName,
    },
    twitter: {
      card: 'summary_large_image',
      title: product.name,
      description: product.description,
      images: product.images || [],
    },
  };
}

export function generatePageMetadata(
  title: string,
  description: string,
  path: string
): Metadata {
  return {
    title,
    description,
    openGraph: {
      type: 'website',
      title: `${title} | ${siteName}`,
      description,
      url: `${siteUrl}${path}`,
      siteName,
    },
    twitter: {
      card: 'summary',
      title: `${title} | ${siteName}`,
      description,
    },
  };
}

// JSON-LD structured data generators
export function generateOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteName,
    url: siteUrl,
    logo: `${siteUrl}/assets/logo.png`,
    description: siteDescription,
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+91-1234567890',
      contactType: 'Customer Service',
      email: 'support@rainor.com',
      areaServed: 'IN',
      availableLanguage: 'English',
    },
    sameAs: [
      // Add social media URLs when available
    ],
  };
}

export function generateProductSchema(product: {
  name: string;
  description: string;
  price: number;
  images?: string[];
  slug: string;
  sku?: string;
  brand?: string;
  rating?: number;
  reviewCount?: number;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.images || [],
    sku: product.sku,
    brand: {
      '@type': 'Brand',
      name: product.brand || siteName,
    },
    offers: {
      '@type': 'Offer',
      url: `${siteUrl}/products/${product.slug}`,
      priceCurrency: 'INR',
      price: product.price,
      availability: 'https://schema.org/InStock',
      seller: {
        '@type': 'Organization',
        name: siteName,
      },
    },
    ...(product.rating &&
      product.reviewCount && {
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: product.rating,
          reviewCount: product.reviewCount,
        },
      }),
  };
}

export function generateBreadcrumbSchema(items: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${siteUrl}${item.url}`,
    })),
  };
}

export function generateWebsiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteName,
    url: siteUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${siteUrl}/products?search={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}
