import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";
import { AuthProvider } from "@/lib/auth/context";
import { CartProvider } from "@/lib/cart/context";
import ConditionalLayout from "@/components/layout/ConditionalLayout";
import { generateOrganizationSchema, generateWebsiteSchema } from "@/lib/seo";

const inter = Inter({ 
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "RAINOR - Redefining Performance | Premium Mobile Accessories",
    template: "%s | RAINOR"
  },
  description: "Discover premium quality mobile chargers, adapters, and cables. RAINOR delivers high-performance charging solutions with industry-leading warranty support.",
  keywords: ["mobile chargers", "phone adapters", "USB-C cables", "fast charging", "mobile accessories", "RAINOR"],
  authors: [{ name: "RAINOR" }],
  creator: "RAINOR",
  publisher: "RAINOR",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: "RAINOR",
    title: "RAINOR - Redefining Performance",
    description: "Premium mobile accessories with industry-leading warranty support",
  },
  twitter: {
    card: "summary_large_image",
    title: "RAINOR - Redefining Performance",
    description: "Premium mobile accessories with industry-leading warranty support",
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
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const organizationSchema = generateOrganizationSchema();
  const websiteSchema = generateWebsiteSchema();

  return (
    <html lang="en" className={inter.variable}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
      </head>
      <body className={`${inter.className} flex flex-col min-h-screen`}>
        <AuthProvider>
          <ToastProvider>
            <CartProvider>
              <ConditionalLayout>
                {children}
              </ConditionalLayout>
            </CartProvider>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
