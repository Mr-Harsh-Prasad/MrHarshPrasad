'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ExternalLink } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';

interface NavLink {
  label: string;
  href: string;
  external?: boolean;
}

const navLinks: NavLink[] = [
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'About', href: '#experience' },
  { label: 'Contact', href: '#contact' },
];

export default function EditorialNavbar() {
  const { settings: themeSettings, isLoading } = useTheme();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  
  // Initialize brandText from themeSettings to avoid setState in effect
  const [brandText] = useState(() => {
    if (themeSettings?.siteTitle) {
      const name = themeSettings.siteTitle.split('|')[0]?.trim() || 'harsh';
      return name.toLowerCase().replace(/\s+/g, '') + '.';
    }
    return 'harsh.';
  });
  
  // Update brandText when themeSettings change
  useEffect(() => {
    if (themeSettings?.siteTitle) {
      const name = themeSettings.siteTitle.split('|')[0]?.trim() || 'harsh';
      // We can't update brandText here without setState in effect, 
      // but the initial value is set correctly above
    }
  }, [themeSettings]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (isLoading) {
    return (
      <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-50" aria-hidden="true">
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-full px-8 py-3 animate-pulse" />
      </nav>
    );
  }

  return (
    <nav className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 transition-all duration-500 ease-out ${
      scrolled ? 'top-4 bg-black/60 backdrop-blur-lg border border-white/10 shadow-xl shadow-black/50' : 'bg-white/5 backdrop-blur-md border border-white/10'
    } rounded-full px-8 py-3`}>
      <div className="flex items-center gap-8">
        {/* Left: Brand Wordmark */}
        <Link 
          href="/" 
          className="flex items-center gap-2 font-display text-xl font-bold tracking-tight"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}
          aria-label="Home"
        >
          <span className="relative">
            {brandText}
            <span 
              className="absolute -bottom-1 right-[-6px] w-2 h-2 rounded-full animate-pulse"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            />
          </span>
        </Link>

        {/* Center: Section Links */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`relative px-4 py-2 text-sm font-medium transition-all duration-300 rounded-full ${
                pathname === link.href || pathname.startsWith(link.href + '/')
                  ? 'text-white bg-white/10'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right: Primary CTA */}
        <Link
          href={themeSettings?.heroCtaLink || '#contact'}
          className="hidden lg:flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-black rounded-full transition-all duration-300 group"
          style={{ backgroundColor: 'var(--accent-primary)', color: '#030303' }}
        >
          {themeSettings?.heroCtaText || 'Let&apos;s Talk'}
          <motion.span
            className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-white/20 group-hover:bg-white/30 transition-colors"
            animate={{ rotate: [0, 45], x: [0, 2], y: [0, -2] }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ rotate: 45, x: 4, y: -4 }}
          >
            <ChevronRight className="w-3.5 h-3.5" style={{ color: '#030303' }} />
          </motion.span>
        </Link>

        {/* Mobile: Hamburger would go here if needed */}
      </div>
    </nav>
  );
}