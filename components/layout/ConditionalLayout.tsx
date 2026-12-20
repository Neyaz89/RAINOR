'use client';

import { usePathname } from 'next/navigation';
import Header from './Header';
import Footer from './Footer';
import WarrantyMarquee from '../WarrantyMarquee';

export default function ConditionalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/admin');

  if (isAdminRoute) {
    // Admin pages - no header/footer/marquee
    return <>{children}</>;
  }

  // Regular pages - with header/footer/marquee
  return (
    <>
      <Header />
      {/* Spacer to compensate for fixed header (h-20 header) */}
      <div className="h-20" />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
}
