import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://rainor.com';

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin/*',
          '/account/*',
          '/api/*',
          '/checkout',
          '/cart',
          '/*?*', // Disallow URLs with query parameters (except sitemap)
        ],
      },
      {
        userAgent: '*',
        allow: ['/products', '/warranty', '/support'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
