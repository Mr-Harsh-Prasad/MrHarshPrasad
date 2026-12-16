'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useTheme } from '@/components/ThemeProvider';
import { ChevronRight, Sparkles, Zap, Code2, Database, Globe, Layers } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface HeroSettings {
  heroEyebrowText: string;
  heroEyebrowDotColor: string;
  heroHeadlineLine1: string;
  heroHeadlineHighlight1: string;
  heroHeadlineLine2: string;
  heroHeadlineHighlight2: string;
  heroCenterpieceUrl: string;
  heroCenterpieceType: string;
  heroCenterpieceAlt: string;
  heroSubcopyLine1: string;
  heroSubcopyLine2: string;
  heroCtaText: string;
  heroCtaLink: string;
  heroSecondaryCtaText: string;
  heroSecondaryCtaLink: string;
  marqueeItems: string[];
}

const defaultSettings: HeroSettings = {
  heroEyebrowText: 'Full-Stack Engineer & Creative Developer',
  heroEyebrowDotColor: '#ccff00',
  heroHeadlineLine1: 'Engineered by',
  heroHeadlineHighlight1: 'logic',
  heroHeadlineLine2: 'Crafted for',
  heroHeadlineHighlight2: 'humans',
  heroCenterpieceUrl: '',
  heroCenterpieceType: 'auto',
  heroCenterpieceAlt: 'Interactive centerpiece',
  heroSubcopyLine1: 'Building performant, accessible web experiences',
  heroSubcopyLine2: 'with modern tech & thoughtful design',
  heroCtaText: 'View Projects',
  heroCtaLink: '#projects',
  heroSecondaryCtaText: 'Get in Touch',
  heroSecondaryCtaLink: '#contact',
  marqueeItems: [
    'Java', 'Spring Boot', 'Next.js', 'PostgreSQL', 'GSAP', 'TypeScript',
    'React', 'Tailwind CSS', 'Docker', 'AWS', 'Neon', 'Vercel'
  ],
};

const fallbackCenterpieceIcons = [
  { icon: Code2, label: 'Code', color: '#ccff00' },
  { icon: Database, label: 'Data', color: '#00ffcc' },
  { icon: Globe, label: 'Web', color: '#88ff00' },
  { icon: Layers, label: '3D', color: '#ffcc00' },
  { icon: Zap, label: 'Perf', color: '#ff66cc' },
  { icon: Sparkles, label: 'UI', color: '#cc66ff' },
];

export default function EditorialHero() {
  const { settings: themeSettings, isLoading } = useTheme();
  const [heroSettings, setHeroSettings] = useState<HeroSettings>(defaultSettings);
  // Initialize prefersReducedMotion from media query to avoid setState in effect
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });
  
  // Use theme settings for reduced motion
  const themeReducedMotion = themeSettings?.reducedMotion ?? false;
  
  const heroRef = useRef<HTMLElement>(null);
  const centerpieceRef = useRef<HTMLDivElement>(null);
  const headlineLine1Ref = useRef<HTMLDivElement>(null);
  const headlineLine2Ref = useRef<HTMLDivElement>(null);
  const highlight1Ref = useRef<HTMLSpanElement>(null);
  const highlight2Ref = useRef<HTMLSpanElement>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);
  const subcopyRef = useRef<HTMLDivElement>(null);
  const ctaPrimaryRef = useRef<HTMLAnchorElement>(null);
  const ctaSecondaryRef = useRef<HTMLAnchorElement>(null);
  const ctxRef = useRef<gsap.Context | null>(null);

  // Listen for reduced motion preference changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Fetch hero settings
  useEffect(() => {
    async function fetchSettings() {
      try {
        const res = await fetch('/api/settings', { cache: 'no-store' });
        const data = await res.json();
        if (data.success && data.data) {
          setHeroSettings(prev => ({ ...prev, ...data.data }));
        }
      } catch (error) {
        console.error('Failed to fetch hero settings:', error);
      }
    }
    fetchSettings();
  }, []);

  // GSAP Animation Context
  useEffect(() => {
    if (!heroRef.current || prefersReducedMotion || themeReducedMotion) return;

    ctxRef.current = gsap.context(() => {
      const hero = heroRef.current!;
      
      // Eyebrow badge entrance
      gsap.fromTo(eyebrowRef.current, 
        { opacity: 0, y: 30, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: 'power4.out', delay: 0.1 }
      );

      // Headline Line 1 - Masked reveal
      const line1Words = headlineLine1Ref.current?.querySelectorAll('.word') || [];
      gsap.fromTo(line1Words,
        { yPercent: 100, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 1, ease: 'power4.out', stagger: 0.05, delay: 0.2 }
      );

      // Highlight 1 - Delayed reveal with scale
      gsap.fromTo(highlight1Ref.current,
        { yPercent: 100, opacity: 0, scale: 0.9 },
        { yPercent: 0, opacity: 1, scale: 1, duration: 1, ease: 'power4.out', delay: 0.4 }
      );

      // Headline Line 2 - Masked reveal
      const line2Words = headlineLine2Ref.current?.querySelectorAll('.word') || [];
      gsap.fromTo(line2Words,
        { yPercent: 100, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 1, ease: 'power4.out', stagger: 0.05, delay: 0.35 }
      );

      // Highlight 2
      gsap.fromTo(highlight2Ref.current,
        { yPercent: 100, opacity: 0, scale: 0.9 },
        { yPercent: 0, opacity: 1, scale: 1, duration: 1, ease: 'power4.out', delay: 0.55 }
      );

      // Subcopy
      gsap.fromTo(subcopyRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: 0.6 }
      );

      // CTA Buttons
      gsap.fromTo([ctaPrimaryRef.current, ctaSecondaryRef.current],
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, delay: 0.7 }
      );

      // Centerpiece entrance
      gsap.fromTo(centerpieceRef.current,
        { opacity: 0, scale: 0.9, y: 40 },
        { opacity: 1, scale: 1, y: 0, duration: 1.2, ease: 'power4.out', delay: 0.3 }
      );

      // Ambient glow pulse
      const glowEl = hero.querySelector('.ambient-glow') as HTMLElement;
      if (glowEl) {
        gsap.to(glowEl, {
          opacity: 0.6,
          scale: 1.05,
          duration: 4,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1
        });
      }

      // Scroll-linked parallax for centerpiece
      ScrollTrigger.create({
        trigger: hero,
        start: 'top top',
        end: 'bottom top',
        scrub: 1,
        onUpdate: (self) => {
          const progress = self.progress;
          if (centerpieceRef.current) {
            gsap.set(centerpieceRef.current, {
              y: progress * -100,
              scale: 1 - progress * 0.15,
              opacity: 1 - progress * 0.8,
            });
          }
        }
      });

    }, heroRef);

    return () => {
      ctxRef.current?.revert();
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, [heroSettings, prefersReducedMotion, themeReducedMotion]);

  // Mouse-move 3D tilt for centerpiece
  useEffect(() => {
    if (prefersReducedMotion || !centerpieceRef.current) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = centerpieceRef.current!.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const deltaX = (e.clientX - centerX) / (rect.width / 2);
      const deltaY = (e.clientY - centerY) / (rect.height / 2);

      gsap.to(centerpieceRef.current, {
        rotationY: deltaX * 8,
        rotationX: -deltaY * 8,
        duration: 0.6,
        ease: 'power3.out',
      });
    };

    const handleMouseLeave = () => {
      gsap.to(centerpieceRef.current, {
        rotationY: 0,
        rotationX: 0,
        duration: 0.8,
        ease: 'elastic.out(1, 0.5)',
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [prefersReducedMotion]);

  // Split text into words for masked animation
  const splitIntoWords = (text: string) => {
    return text.split(' ').map((word, i) => (
      <span key={i} className="word inline-block whitespace-nowrap">{word}</span>
    ));
  };

  if (isLoading) {
    return (
      <section ref={heroRef} id="hero" className="relative min-h-[92vh] flex items-center justify-center overflow-hidden bg-black">
        <div className="ambient-glow" style={{ background: 'radial-gradient(ellipse at center, var(--accent-primary) 0%, transparent 70%)' }} />
        <div className="absolute inset-0 grid-pattern opacity-20" />
        <div className="absolute inset-0 noise-overlay" />
        <div className="relative z-10 text-center animate-pulse">
          <div className="h-3 w-48 bg-white/10 rounded mx-auto mb-4" />
          <div className="h-10 w-96 bg-white/10 rounded mx-auto mb-2" />
          <div className="h-10 w-80 bg-white/10 rounded mx-auto mb-8" />
          <div className="h-6 w-64 bg-white/10 rounded mx-auto" />
        </div>
      </section>
    );
  }

  const primaryColor = themeSettings?.themePrimaryColor || '#ccff00';
  const accentColor = themeSettings?.themeAccentColor || '#88ff00';

  return (
    <section 
      ref={heroRef} 
      id="hero" 
      className="relative min-h-[92vh] flex items-center justify-center overflow-hidden bg-black"
      style={{ 
        '--accent-primary': primaryColor,
        '--accent-secondary': accentColor,
      } as React.CSSProperties}
    >
      {/* Ambient Lighting & Texture */}
      <div 
        className="ambient-glow absolute inset-0 pointer-events-none -z-10"
        style={{ 
          background: `radial-gradient(ellipse at 50% 40%, ${primaryColor}22 0%, transparent 60%), 
                       radial-gradient(ellipse at 50% 80%, ${accentColor}11 0%, transparent 50%)`,
        }} 
      />
      <div className="absolute inset-0 grid-pattern opacity-15 pointer-events-none" />
      <div className="absolute inset-0 noise-overlay pointer-events-none" />

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
        {/* Left: Editorial Content */}
        <div className="flex flex-col gap-8">
          {/* Eyebrow Badge */}
          <motion.div 
            ref={eyebrowRef}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10"
            style={{ borderColor: `${heroSettings.heroEyebrowDotColor}40` }}
          >
            <motion.span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: heroSettings.heroEyebrowDotColor }}
              animate={{ opacity: [1, 0.4, 1], scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            />
            <span className="text-sm font-mono tracking-wider text-gray-300">
              {heroSettings.heroEyebrowText}
            </span>
          </motion.div>

          {/* Mixed-Typography Display Headline */}
          <div className="flex flex-col gap-3">
            {/* Line 1 */}
            <div ref={headlineLine1Ref} className="overflow-hidden">
              <h1 className="font-display text-5xl md:text-7xl lg:text-8xl leading-[0.95] tracking-[-0.04em] text-white">
                {splitIntoWords(heroSettings.heroHeadlineLine1)}
                <span 
                  ref={highlight1Ref}
                  className="ml-2 italic font-serif font-normal"
                  style={{ 
                    fontFamily: 'Georgia, serif',
                    color: primaryColor,
                    textShadow: `0 0 40px ${primaryColor}80`,
                  }}
                >
                  {heroSettings.heroHeadlineHighlight1}
                </span>
                <span className="ml-1">.</span>
              </h1>
            </div>

            {/* Line 2 */}
            <div ref={headlineLine2Ref} className="overflow-hidden">
              <h1 className="font-display text-5xl md:text-7xl lg:text-8xl leading-[0.95] tracking-[-0.04em] text-white">
                {splitIntoWords(heroSettings.heroHeadlineLine2)}
                <span 
                  ref={highlight2Ref}
                  className="ml-2 italic font-serif font-normal"
                  style={{ 
                    fontFamily: 'Georgia, serif',
                    color: accentColor,
                    textShadow: `0 0 40px ${accentColor}80`,
                  }}
                >
                  {heroSettings.heroHeadlineHighlight2}
                </span>
                <span className="ml-1">.</span>
              </h1>
            </div>
          </div>

          {/* Subcopy Value Proposition */}
          <div ref={subcopyRef} className="flex flex-col gap-1.5 text-lg md:text-xl text-gray-400 max-w-xl">
            <p className="font-medium text-gray-200">{heroSettings.heroSubcopyLine1}</p>
            <p>{heroSettings.heroSubcopyLine2}</p>
          </div>

          {/* Dual Action Bar */}
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Link
              ref={ctaPrimaryRef}
              href={heroSettings.heroCtaLink}
              className="group inline-flex items-center justify-center gap-3 px-8 py-4 text-base font-bold rounded-full transition-all duration-300"
              style={{ 
                backgroundColor: primaryColor, 
                color: '#030303',
                boxShadow: `0 0 40px ${primaryColor}60`,
              }}
            >
              {heroSettings.heroCtaText}
              <motion.span
                className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/20 group-hover:bg-white/30 transition-colors"
                whileHover={{ rotate: 45, x: 4, y: -4 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                <ChevronRight className="w-4 h-4" style={{ color: '#030303' }} />
              </motion.span>
            </Link>

            <Link
              ref={ctaSecondaryRef}
              href={heroSettings.heroSecondaryCtaLink}
              className="group inline-flex items-center justify-center gap-3 px-8 py-4 text-base font-medium rounded-full transition-all duration-300 border"
              style={{ 
                borderColor: 'rgba(255,255,255,0.2)',
                color: 'rgba(255,255,255,0.9)',
                backgroundColor: 'rgba(255,255,255,0.03)',
              }}
            >
              <Sparkles className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" style={{ color: primaryColor }} />
              {heroSettings.heroSecondaryCtaText}
            </Link>
          </div>
        </div>

        {/* Right: Interactive Centerpiece Visual */}
        <div className="relative">
          <div 
            ref={centerpieceRef}
            className="relative aspect-square max-w-lg mx-auto"
            style={{ 
              perspective: '1000px',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Glow Ring Behind Centerpiece */}
            <div 
              className="absolute inset-0 -z-10 rounded-full blur-3xl opacity-50 animate-pulse"
              style={{ 
                background: `radial-gradient(ellipse at center, ${primaryColor}44 0%, ${accentColor}22 50%, transparent 100%)`,
                animationDuration: '4s',
              }}
            />

            {/* Centerpiece Content */}
            {heroSettings.heroCenterpieceUrl && heroSettings.heroCenterpieceType !== 'fallback' ? (
              <motion.div 
                className="w-full h-full"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {heroSettings.heroCenterpieceType === '3d' ? (
                  // Placeholder for 3D model viewer - would integrate with Three.js
                  <div className="w-full h-full rounded-2xl bg-gradient-to-br from-white/5 to-white/10 flex items-center justify-center border border-white/10">
                    <span className="text-gray-500">3D Model Viewer</span>
                  </div>
                ) : (
                  <Image
                    src={heroSettings.heroCenterpieceUrl}
                    alt={heroSettings.heroCenterpieceAlt}
                    fill
                    className="object-contain drop-shadow-[0_0_80px_rgba(204,255,0,0.3)]"
                    sizes="50vw"
                    priority
                  />
                )}
              </motion.div>
            ) : (
              // Glassmorphism Fallback - Interactive Sculptural Visual
              <div className="w-full h-full relative" style={{ transformStyle: 'preserve-3d' }}>
                {/* Floating Orbital Elements */}
                <div className="absolute inset-0" style={{ transformStyle: 'preserve-3d' }}>
                  {fallbackCenterpieceIcons.map((item, i) => {
                    const angle = (i / fallbackCenterpieceIcons.length) * Math.PI * 2;
                    const radius = 140;
                    const x = Math.cos(angle) * radius;
                    const y = Math.sin(angle) * radius;
                    return (
                      <motion.div
                        key={item.label}
                        className="absolute w-16 h-16 rounded-2xl flex items-center justify-center glass-strong"
                        style={{ 
                          transform: `translate3d(${x}px, ${y}px, 0) rotate(${angle}rad)`,
                          borderColor: `${item.color}40`,
                          transformStyle: 'preserve-3d',
                        }}
                        animate={{ 
                          y: [-10, 10, -10],
                          rotate: [0, 5, -5, 0],
                        }}
                        transition={{ 
                          duration: 4 + i * 0.5, 
                          repeat: Infinity, 
                          ease: 'easeInOut',
                          delay: i * 0.3,
                        }}
                      >
                        <item.icon className="w-7 h-7" style={{ color: item.color }} />
                        <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs font-mono whitespace-nowrap opacity-60" style={{ color: item.color }}>
                          {item.label}
                        </span>
                      </motion.div>
                    );
                  })}
                  
                  {/* Central Core */}
                  <motion.div
                    className="absolute inset-0 flex items-center justify-center"
                    style={{ transformStyle: 'preserve-3d' }}
                    animate={{ 
                      scale: [1, 1.02, 1],
                      rotate: [0, 1, -1, 0],
                    }}
                    transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <div className="relative w-48 h-48 rounded-2xl flex items-center justify-center" style={{ 
                      background: `linear-gradient(135deg, ${primaryColor}22 0%, ${accentColor}11 100%)`,
                      border: `1px solid ${primaryColor}40`,
                      boxShadow: `0 0 80px ${primaryColor}33, inset 0 0 80px ${primaryColor}11`,
                    }}>
                      <div className="absolute inset-0 rounded-2xl bg-gradient-to-t from-transparent via-white/5 to-transparent" />
                      <Code2 className="w-16 h-16 text-white/80" style={{ color: primaryColor }} />
                      <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-center">
                        <span className="text-xs font-mono tracking-widest text-gray-500">CORE</span>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>
            )}

            {/* Depth Rings */}
            <div className="absolute inset-0 -z-10" style={{ transformStyle: 'preserve-3d' }}>
              {[1, 2, 3].map((ring) => (
                <motion.div
                  key={ring}
                  className="absolute inset-0 rounded-full border"
                  style={{ 
                    borderColor: ring === 1 ? `${primaryColor}30` : ring === 2 ? `${accentColor}20` : `${primaryColor}10`,
                    borderWidth: ring === 1 ? '1px' : '0.5px',
                    transform: `translateZ(${-ring * 20}px) scale(${1 + ring * 0.1})`,
                  }}
                  animate={{ 
                    rotate: [0, 360],
                    opacity: [0.4, 0.8, 0.4],
                  }}
                  transition={{ 
                    duration: 20 + ring * 5, 
                    repeat: Infinity, 
                    ease: 'linear',
                    delay: ring * 2,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-gray-500"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        style={{ pointerEvents: 'none' }}
      >
        <span className="text-xs font-mono tracking-widest uppercase">Scroll</span>
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </motion.div>
    </section>
  );
}