'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Search, ShoppingCart, User, Heart, Menu, X, LogOut } from 'lucide-react';
import { useAuth } from '@/lib/auth/context';
import { useCart } from '@/lib/cart/context';
import Button from '@/components/ui/Button';

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  
  const { isAuthenticated, isAdmin, profile, signOut } = useAuth();
  const { cart } = useCart();
  
  const navigation = [
    { name: 'Home', href: '/' },
    { name: 'Products', href: '/products' },
    { name: 'Warranty', href: '/warranty' },
    { name: 'Support', href: '/support' },
  ];

  // Handle scroll behavior
  useEffect(() => {
    const controlHeader = () => {
      const currentScrollY = window.scrollY;
      
      if (currentScrollY < 10) {
        // Always show header at the top
        setIsVisible(true);
      } else if (currentScrollY > lastScrollY) {
        // Scrolling down - hide header
        setIsVisible(false);
        setShowUserMenu(false); // Close user menu when hiding
      } else {
        // Scrolling up - show header
        setIsVisible(true);
      }
      
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', controlHeader);
    return () => window.removeEventListener('scroll', controlHeader);
  }, [lastScrollY]);

  const handleSignOut = async () => {
    await signOut();
    setShowUserMenu(false);
  };
  
  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-40 transition-transform duration-300 ${
        isVisible ? 'translate-y-0' : '-translate-y-full'
      }`}
    >
      <div className="container mx-auto px-4 lg:px-6 xl:px-8 max-w-[1400px]">
        <div className="bg-cosmic-red shadow-sm rounded-b-lg relative">
          {/* Red to blue gradient borders - left, right, bottom only */}
          <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-red-600 to-blue-500 rounded-bl-lg"></div>
          <div className="absolute right-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-red-600 to-blue-500 rounded-br-lg"></div>
          <div className="absolute left-0 right-0 bottom-0 h-[2px] bg-gradient-to-r from-red-600 via-blue-500 to-red-600 rounded-b-lg"></div>
          <div className="flex items-center justify-between h-20 px-6">
          {/* Logo */}
          <Link href="/" className="flex items-center flex-shrink-0">
            <Image
              src="/assets/logo.png"
              alt="RAINOR"
              width={140}
              height={50}
              priority
              className="h-10 w-auto"
            />
          </Link>
          
          {/* Desktop Navigation - Centered */}
          <nav className="hidden lg:flex items-center gap-8 absolute left-1/2 transform -translate-x-1/2 pointer-events-none">
            <div className="pointer-events-auto flex items-center gap-8">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="text-sm font-medium text-white hover:text-gray-200 transition-colors"
              >
                {item.name}
              </Link>
            ))}
            </div>
          </nav>
          
          {/* Actions - Right aligned */}
          <div className="flex items-center gap-4">
            {/* Search Icon */}
            <button
              className="hidden md:block p-2 text-white hover:text-gray-200 transition-colors"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </button>
            
            {/* Wishlist Icon */}
            <Link
              href="/account/wishlist"
              className="hidden md:block p-2 text-white hover:text-gray-200 transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
            </Link>
            
            {/* Cart Icon */}
            <Link
              href="/cart"
              className="relative p-2 text-white hover:text-gray-200 transition-colors"
              aria-label="Shopping cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {cart.total_items > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-royal-blue text-white text-xs flex items-center justify-center rounded-full font-semibold">
                  {cart.total_items}
                </span>
              )}
            </Link>
            
            {/* Account Icon/Menu */}
            {isAuthenticated ? (
              <div className="hidden md:block relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="p-2 text-white hover:text-gray-200 transition-colors"
                  aria-label="Account menu"
                >
                  <User className="w-5 h-5" />
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                    <div className="px-4 py-2 border-b border-gray-200">
                      <p className="text-sm font-medium text-gray-900 truncate">{profile?.full_name}</p>
                      <p className="text-xs text-gray-500 truncate">{profile?.email}</p>
                    </div>
                    <Link
                      href="/account"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-brand-blue transition-colors"
                      onClick={() => setShowUserMenu(false)}
                    >
                      My Account
                    </Link>
                    <Link
                      href="/account/orders"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-brand-blue transition-colors"
                      onClick={() => setShowUserMenu(false)}
                    >
                      Orders
                    </Link>
                    <Link
                      href="/account/wishlist"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-brand-blue transition-colors"
                      onClick={() => setShowUserMenu(false)}
                    >
                      Wishlist
                    </Link>
                    {isAdmin && (
                      <>
                        <div className="border-t border-gray-200 my-2" />
                        <Link
                          href="/admin"
                          className="block px-4 py-2 text-sm text-brand-blue hover:bg-blue-50 transition-colors font-medium"
                          onClick={() => setShowUserMenu(false)}
                        >
                          Admin Dashboard
                        </Link>
                      </>
                    )}
                    <div className="border-t border-gray-200 my-2" />
                    <button
                      onClick={handleSignOut}
                      className="w-full text-left px-4 py-2 text-sm text-brand-red hover:bg-red-50 transition-colors flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link href="/login">
                  <button className="p-2 text-white hover:text-gray-200 transition-colors">
                    <User className="w-5 h-5" />
                  </button>
                </Link>
              </div>
            )}
            
            {/* Mobile Menu Toggle */}
            <button
              className="lg:hidden p-2 text-white hover:text-gray-200 transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle menu"
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
          </div>
        </div>
        
        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="bg-cosmic-red rounded-b-lg relative mt-2">
            {/* Red to blue gradient borders - left, right, bottom only */}
            <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-red-600 to-blue-500 rounded-bl-lg"></div>
            <div className="absolute right-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-red-600 to-blue-500 rounded-br-lg"></div>
            <div className="absolute left-0 right-0 bottom-0 h-[2px] bg-gradient-to-r from-red-600 via-blue-500 to-red-600 rounded-b-lg"></div>
            <div className="lg:hidden border-t border-white/20 py-4 px-6">
            <nav className="flex flex-col gap-4">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="text-sm font-medium text-white hover:text-gray-200 transition-colors px-2 py-1"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
              <div className="border-t border-white/20 pt-4 mt-2">
                {isAuthenticated ? (
                  <>
                    <Link
                      href="/account"
                      className="flex items-center gap-2 text-white hover:text-gray-200 font-medium transition-colors px-2 py-2"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <User className="w-5 h-5" />
                      {profile?.full_name || 'My Account'}
                    </Link>
                    <Link
                      href="/account/wishlist"
                      className="flex items-center gap-2 text-white hover:text-gray-200 transition-colors px-2 py-2"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <Heart className="w-5 h-5" />
                      Wishlist
                    </Link>
                    {isAdmin && (
                      <Link
                        href="/admin"
                        className="flex items-center gap-2 text-brand-blue bg-white hover:bg-gray-100 font-medium transition-colors px-2 py-2 mt-2 rounded"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      onClick={() => {
                        handleSignOut();
                        setIsMobileMenuOpen(false);
                      }}
                      className="flex items-center gap-2 text-white hover:text-gray-200 font-medium transition-colors px-2 py-2 mt-2 w-full text-left"
                    >
                      <LogOut className="w-5 h-5" />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <div className="space-y-2 px-2">
                    <Link
                      href="/login"
                      className="block text-center py-2 px-4 text-white border border-white/30 rounded hover:bg-white/10 transition-colors"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/register"
                      className="block text-center py-2 px-4 bg-royal-blue text-white rounded hover:bg-blue-700 transition-colors"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </nav>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
