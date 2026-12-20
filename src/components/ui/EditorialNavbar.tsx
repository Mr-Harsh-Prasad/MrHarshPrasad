'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';

interface NavLink {
  label: string;
  href: string;
  id: string;
}

const navLinks: NavLink[] = [
  { label: 'Projects', href: '#projects', id: 'projects' },
  { label: 'Skills', href: '#skills', id: 'skills' },
  { label: 'About', href: '#experience', id: 'experience' },
  { label: 'Contact', href: '#contact', id: 'contact' },
];

/** Magnetic nav link — leans toward the cursor without re-rendering. */
function MagneticNavLink({
  link,
  isActive,
  onNavigate,
}: {
  link: NavLink;
  isActive: boolean;
  onNavigate?: () => void;
}) {
  const ref = useRef<HTMLAnchorElement>(null);

  const handleMove = (event: React.PointerEvent<HTMLAnchorElement>) => {
    const el = ref.current;
    if (!el || event.pointerType === 'touch') return;
    const rect = el.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    el.style.transform = `translate3d(${(x * 0.22).toFixed(2)}px, ${(y * 0.28).toFixed(2)}px, 0)`;
  };

  const handleLeave = () => {
    const el = ref.current;
    if (el) el.style.transform = 'translate3d(0,0,0)';
  };

  return (
    <a
      ref={ref}
      href={link.href}
      onClick={onNavigate}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`site-nav__link ${isActive ? 'is-active' : ''}`}
      data-cursor="hover"
      style={{ transition: 'transform 0.4s cubic-bezier(0.16,1,0.3,1), color 0.3s ease, background-color 0.3s ease' }}
    >
      {link.label}
    </a>
  );
}

/**
 * EditorialNavbar — a minimal glass capsule that shrinks, blurs and lifts its
 * glow as you scroll. Active section is tracked with an IntersectionObserver
 * (cheap, no scroll math per frame) and the whole bar is magnetic on hover.
 */
export default function EditorialNavbar() {
  const { settings: themeSettings, isLoading } = useTheme();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>('hero');
  const [menuOpen, setMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  const brandName = themeSettings?.siteTitle?.split('|')[0]?.trim() || 'harsh';
  const brandText = `${brandName.toLowerCase().replace(/\s+/g, '')}.`;
  const primaryColor = themeSettings?.themePrimaryColor || '#ccff00';

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        setScrolled(window.scrollY > 24);
        frame = 0;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (pathname !== '/') return;

    const sections = navLinks
      .map((link) => document.getElementById(link.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
    const hero = document.getElementById('hero');
    if (hero) observer.observe(hero);

    return () => observer.disconnect();
  }, [pathname]);

  if (pathname?.startsWith('/admin')) return null;

  const resolveHref = (href: string) => (href.startsWith('#') && pathname !== '/' ? `/${href}` : href);

  return (
    <nav
      ref={navRef}
      className={`site-nav ${scrolled ? 'is-scrolled' : ''}`}
      aria-label="Primary"
    >
      <Link href="/" className="site-nav__brand" data-cursor="hover" data-cursor-label="Home">
        <span className="site-nav__brand-dot" style={{ background: primaryColor, boxShadow: `0 0 12px ${primaryColor}` }} />
        {brandText}
      </Link>

      <div className="site-nav__links flex items-center gap-0.5">
        {isLoading
          ? [0, 1, 2, 3].map((index) => (
              <span key={index} className="h-7 w-16 animate-pulse rounded-full bg-white/[0.06]" />
            ))
          : navLinks.map((link) => (
              <MagneticNavLink
                key={link.href}
                link={{ ...link, href: resolveHref(link.href) }}
                isActive={activeId === link.id}
              />
            ))}
      </div>

      <Link
        href={resolveHref(themeSettings?.heroCtaLink || '#contact')}
        className="site-nav__cta group relative hidden items-center gap-2 overflow-hidden rounded-full px-4 py-2 text-[0.76rem] font-bold text-[#04040a] transition-transform duration-300 hover:scale-[1.03] sm:flex"
        style={{ background: primaryColor, boxShadow: `0 8px 26px -12px ${primaryColor}` }}
        data-cursor="hover"
        data-cursor-label="Talk"
      >
        <span className="relative z-10">{themeSettings?.heroCtaText || "Let's Talk"}</span>
        <ArrowUpRight className="relative z-10 h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        <span className="absolute inset-0 -translate-x-full bg-white/30 transition-transform duration-500 group-hover:translate-x-0" />
      </Link>

      {/* Mobile toggle */}
      <button
        type="button"
        onClick={() => setMenuOpen((open) => !open)}
        className="ml-auto inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/80 md:hidden"
        aria-expanded={menuOpen}
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
      >
        {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </button>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="site-nav__mobile-panel md:hidden"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            {navLinks.map((link, index) => (
              <motion.a
                key={link.href}
                href={resolveHref(link.href)}
                onClick={() => setMenuOpen(false)}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.04 * index, duration: 0.3 }}
                className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm text-white/70 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                {link.label}
                <span className="font-mono text-[9px] text-white/25">0{index + 1}</span>
              </motion.a>
            ))}
            <a
              href={resolveHref(themeSettings?.heroCtaLink || '#contact')}
              onClick={() => setMenuOpen(false)}
              className="mt-1 flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-bold"
              style={{ background: primaryColor, color: '#04040a' }}
            >
              {themeSettings?.heroCtaText || "Let's Talk"}
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
