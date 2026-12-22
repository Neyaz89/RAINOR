import Link from 'next/link';
import Image from 'next/image';
import { Facebook, Instagram, Twitter, Youtube, Linkedin } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  
  const footerLinks = {
    becomePartner: [
      { name: 'Corporate Gifting', href: '/corporate' },
      { name: 'Become A Partner', href: '/partner' },
    ],
    aboutUs: [
      { name: 'About Us', href: '/about' },
      { name: 'Career', href: '/career' },
      { name: 'Blog', href: '/blog' },
      { name: 'Warranty Policy', href: '/warranty' },
      { name: 'CSR Policy', href: '/csr' },
      { name: 'Privacy Policy', href: '/legal/privacy' },
      { name: 'Term and Conditions', href: '/legal/terms' },
      { name: 'E-Waste Management', href: '/ewaste' },
    ],
    helpDesk: [
      { name: 'Help & Support', href: '/support' },
      { name: 'Track Your Order', href: '/orders/track' },
      { name: 'Warranty Registration', href: '/warranty/register' },
    ],
  };

  const socialLinks = [
    { name: 'Facebook', icon: Facebook, href: 'https://facebook.com' },
    { name: 'Twitter', icon: Twitter, href: 'https://twitter.com' },
    { name: 'LinkedIn', icon: Linkedin, href: 'https://linkedin.com' },
    { name: 'YouTube', icon: Youtube, href: 'https://youtube.com' },
    { name: 'Instagram', icon: Instagram, href: 'https://instagram.com' },
  ];

  return (
    <footer className="bg-brand-blue text-white mt-auto">
      {/* Main Footer */}
      <div className="container mx-auto px-4 lg:px-8 xl:px-12 max-w-[1200px] py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          
          {/* Brand Column with Newsletter */}
          <div className="lg:col-span-2">
            <Link href="/" className="inline-block mb-6">
              <Image
                src="/assets/logo.png"
                alt="RAINOR"
                width={180}
                height={60}
                className="h-12 w-auto rounded-lg"
              />
            </Link>
            
            <h3 className="text-lg font-semibold text-white mb-4">Join The Club</h3>
            <form className="mb-4">
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="Email"
                  className="flex-1 px-4 py-2.5 bg-white/10 border border-white/20 rounded text-white placeholder:text-white/50 focus:outline-none focus:border-white/40 text-sm"
                  aria-label="Email for newsletter"
                />
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-white/20 hover:bg-white/30 text-white rounded transition-colors text-sm font-medium"
                >
                  →
                </button>
              </div>
            </form>
            <p className="text-xs text-white/60 leading-relaxed">
              Subscribe today to hear about our newest offers, new products, collaborations, everything RAINOR - Directly to your inbox.
            </p>
          </div>
          
          {/* Become Partner Links */}
          <div>
            <h3 className="text-base font-semibold text-white mb-4">Become Partner</h3>
            <ul className="space-y-2.5">
              {footerLinks.becomePartner.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/70 hover:text-white transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          
          {/* About Us Links */}
          <div>
            <h3 className="text-base font-semibold text-white mb-4">About Us</h3>
            <ul className="space-y-2.5">
              {footerLinks.aboutUs.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/70 hover:text-white transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          
          {/* Help Desk Links */}
          <div>
            <h3 className="text-base font-semibold text-white mb-4">Help Desk</h3>
            <ul className="space-y-2.5 mb-6">
              {footerLinks.helpDesk.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/70 hover:text-white transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
            
            {/* Follow Us & Contact */}
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-semibold text-white mb-3">Follow Us</h3>
                <div className="flex items-center gap-3">
                  {socialLinks.map((social) => (
                    <a
                      key={social.name}
                      href={social.href}
                      className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded flex items-center justify-center transition-colors"
                      aria-label={social.name}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <social.icon className="w-4 h-4" />
                    </a>
                  ))}
                </div>
              </div>
              
              <div>
                <h3 className="text-base font-semibold text-white mb-3">Contact Us</h3>
                <div className="space-y-2">
                  <p className="text-sm text-white/70">Email Us</p>
                  <a href="tel:+919555245245" className="text-sm font-semibold text-white hover:text-white/80 transition-colors">
                    +91 9555-245-245
                  </a>
                </div>
              </div>
            </div>
          </div>
          
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-white/10">
        <div className="container mx-auto px-4 lg:px-8 xl:px-12 max-w-[1200px] py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-white/60">
            <p>
              © {currentYear} RAINOR Digital Private Limited. All Rights Reserved.
            </p>
            <p>
              CIN - U74140DL2010PTC203767
            </p>
          </div>
          <p className="text-xs text-white/50 mt-4 text-center md:text-left">
            For Queries Contact us: Legal, RAINOR Digital Private Limited, India
          </p>
        </div>
      </div>
    </footer>
  );
}
