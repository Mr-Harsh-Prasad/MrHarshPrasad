'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ChevronRight, Sparkles } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import HeroModel3D, { type PointerNormalized } from '@/components/3d/HeroModel3D';

interface HeroSettings {
  heroEyebrowText: string;
  heroEyebrowDotColor: string;
  heroHeadlineLine1: string;
  heroHeadlineHighlight1: string;
  heroHeadlineLine2: string;
  heroHeadlineHighlight2: string;
  heroSubcopyLine1: string;
  heroSubcopyLine2: string;
  heroCtaText: string;
  heroCtaLink: string;
  heroSecondaryCtaText: string;
  heroSecondaryCtaLink: string;
}

const defaultSettings: HeroSettings = {
  heroEyebrowText: 'Full-Stack Engineer & Creative Developer',
  heroEyebrowDotColor: '#c4ff00',
  heroHeadlineLine1: 'Engineered by',
  heroHeadlineHighlight1: 'logic',
  heroHeadlineLine2: 'Crafted for',
  heroHeadlineHighlight2: 'humans',
  heroSubcopyLine1: 'Building performant, accessible web experiences',
  heroSubcopyLine2: 'with modern tech & thoughtful design',
  heroCtaText: 'View Projects',
  heroCtaLink: '#projects',
  heroSecondaryCtaText: 'Get in Touch',
  heroSecondaryCtaLink: '#contact',
};

interface HeroContentLayerProps {
  variant: 'base' | 'lens';
  heroSettings: HeroSettings;
  primaryColor: string;
  accentColor: string;
  pointerNormRef: React.MutableRefObject<PointerNormalized>;
  reducedMotion: boolean;
  modelAnchorRef?: React.RefObject<HTMLDivElement | null>;
}

function HeroContentLayer({
  variant,
  heroSettings,
  primaryColor,
  accentColor,
  pointerNormRef,
  reducedMotion,
  modelAnchorRef,
}: HeroContentLayerProps) {
  const isLens = variant === 'lens';

  return (
    <div className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-8 pt-28 pb-20 lg:py-24 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
      {/* Left: Editorial Typography & CTAs */}
      <div className="lg:col-span-7 flex flex-col gap-7">
        {/* Eyebrow Pill */}
        <div
          data-hero-anim="eyebrow"
          className="card-3d inline-flex self-start items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/[0.04] border"
          style={{
            borderColor: isLens ? `${heroSettings.heroEyebrowDotColor}66` : 'rgba(255,255,255,0.14)',
          }}
        >
          <span
            className="w-2 h-2 rounded-full animate-pulse"
            style={{
              backgroundColor: heroSettings.heroEyebrowDotColor,
              boxShadow: isLens ? `0 0 12px ${heroSettings.heroEyebrowDotColor}` : 'none',
            }}
          />
          <span className="text-xs sm:text-sm font-mono tracking-wider text-gray-200 uppercase">
            {heroSettings.heroEyebrowText}
          </span>
        </div>

        {/* Display Headline */}
        <div className="flex flex-col gap-2 sm:gap-3">
          <div className="overflow-hidden">
            <h1
              data-hero-anim="headline"
              className="depth-text font-display text-5xl sm:text-6xl md:text-7xl xl:text-[5.5rem] leading-[0.94] tracking-[-0.03em] text-white"
            >
              <span>{heroSettings.heroHeadlineLine1} </span>
              <span
                className="italic font-serif font-normal inline-block"
                style={{
                  fontFamily: 'Georgia, "Times New Roman", serif',
                  color: primaryColor,
                  textShadow: isLens ? `0 0 36px ${primaryColor}88` : `0 0 18px ${primaryColor}33`,
                }}
              >
                {heroSettings.heroHeadlineHighlight1}
              </span>
              <span>.</span>
            </h1>
          </div>

          <div className="overflow-hidden">
            <h1
              data-hero-anim="headline"
              className="depth-text font-display text-5xl sm:text-6xl md:text-7xl xl:text-[5.5rem] leading-[0.94] tracking-[-0.03em] text-white"
            >
              <span>{heroSettings.heroHeadlineLine2} </span>
              <span
                className="italic font-serif font-normal inline-block"
                style={{
                  fontFamily: 'Georgia, "Times New Roman", serif',
                  color: accentColor,
                  textShadow: isLens ? `0 0 36px ${accentColor}88` : `0 0 18px ${accentColor}33`,
                }}
              >
                {heroSettings.heroHeadlineHighlight2}
              </span>
              <span>.</span>
            </h1>
          </div>
        </div>

        {/* Subtitle */}
        <div
          data-hero-anim="subcopy"
          className="flex flex-col gap-1 text-base sm:text-lg md:text-xl text-gray-300/90 max-w-xl leading-relaxed"
        >
          <p className="font-medium text-gray-100">{heroSettings.heroSubcopyLine1}</p>
          <p className="text-gray-400">{heroSettings.heroSubcopyLine2}</p>
        </div>

        {/* Dual Action Bar */}
        <div data-hero-anim="ctas" className="flex flex-col sm:flex-row gap-4 pt-2">
          {isLens ? (
            <>
              <div
                className="btn-3d inline-flex items-center justify-center gap-3 px-8 py-4 text-base font-bold rounded-full"
                style={{
                  backgroundColor: primaryColor,
                  color: '#030303',
                  boxShadow: `0 4px 0 rgba(0,0,0,0.65), 0 0 42px ${primaryColor}70`,
                }}
              >
                <span>{heroSettings.heroCtaText}</span>
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-black/15">
                  <ChevronRight className="w-4 h-4 text-[#030303]" />
                </span>
              </div>

              <div
                className="btn-3d inline-flex items-center justify-center gap-3 px-8 py-4 text-base font-medium rounded-full border"
                style={{
                  borderColor: 'rgba(255,255,255,0.28)',
                  color: 'rgba(255,255,255,0.96)',
                  backgroundColor: 'rgba(255,255,255,0.05)',
                }}
              >
                <Sparkles className="w-4 h-4" style={{ color: primaryColor }} />
                <span>{heroSettings.heroSecondaryCtaText}</span>
              </div>
            </>
          ) : (
            <>
              <Link
                href={heroSettings.heroCtaLink}
                className="btn-3d group inline-flex items-center justify-center gap-3 px-8 py-4 text-base font-bold rounded-full"
                style={{
                  backgroundColor: primaryColor,
                  color: '#030303',
                  boxShadow: `0 4px 0 rgba(0,0,0,0.65), 0 0 28px ${primaryColor}40`,
                }}
              >
                <span>{heroSettings.heroCtaText}</span>
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-black/15 transition-transform duration-300 group-hover:translate-x-0.5">
                  <ChevronRight className="w-4 h-4 text-[#030303]" />
                </span>
              </Link>

              <Link
                href={heroSettings.heroSecondaryCtaLink}
                className="btn-3d group inline-flex items-center justify-center gap-3 px-8 py-4 text-base font-medium rounded-full border hover:bg-white/[0.06]"
                style={{
                  borderColor: 'rgba(255,255,255,0.22)',
                  color: 'rgba(255,255,255,0.9)',
                  backgroundColor: 'rgba(255,255,255,0.03)',
                }}
              >
                <Sparkles
                  className="w-4 h-4 transition-transform duration-300 group-hover:rotate-90"
                  style={{ color: primaryColor }}
                />
                <span>{heroSettings.heroSecondaryCtaText}</span>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Right: 3D Sculpture / Model Container */}
      <div className="lg:col-span-5 relative flex items-center justify-center">
        <div
          ref={modelAnchorRef}
          data-hero-anim="model"
          className="relative w-full max-w-[440px] h-[340px] sm:h-[400px] lg:h-[480px] mx-auto"
        >
          {/* Ambient Rim Halo behind 3D Sculpture */}
          <div
            className="absolute inset-6 rounded-full blur-3xl pointer-events-none"
            style={{
              background: isLens
                ? `radial-gradient(circle at 55% 45%, ${primaryColor}38 0%, rgba(255,255,255,0.08) 45%, transparent 72%)`
                : `radial-gradient(circle at 55% 45%, ${primaryColor}20 0%, rgba(255,255,255,0.04) 45%, transparent 72%)`,
            }}
          />

          {/* Subtle Brutalist Corner Reticles */}
          <div className="absolute inset-2 pointer-events-none">
            <span
              className="absolute top-0 left-0 w-4 h-4 border-t border-l"
              style={{ borderColor: isLens ? `${primaryColor}99` : 'rgba(255,255,255,0.2)' }}
            />
            <span
              className="absolute top-0 right-0 w-4 h-4 border-t border-r"
              style={{ borderColor: isLens ? `${primaryColor}99` : 'rgba(255,255,255,0.2)' }}
            />
            <span
              className="absolute bottom-0 left-0 w-4 h-4 border-b border-l"
              style={{ borderColor: isLens ? `${primaryColor}99` : 'rgba(255,255,255,0.2)' }}
            />
            <span
              className="absolute bottom-0 right-0 w-4 h-4 border-b border-r"
              style={{ borderColor: isLens ? `${primaryColor}99` : 'rgba(255,255,255,0.2)' }}
            />
            <span
              className="absolute bottom-2 right-4 text-[10px] font-mono tracking-[0.25em] uppercase"
              style={{ color: isLens ? primaryColor : 'rgba(255,255,255,0.35)' }}
            >
              OBJ // 01
            </span>
          </div>

          {/* Interactive Three.js Model / Fallback Sculpture Bust */}
          <HeroModel3D
            modelUrl="/models/me.glb"
            pointerRef={pointerNormRef}
            accentColor={primaryColor}
            secondaryColor={accentColor}
            reducedMotion={reducedMotion}
            variant={variant}
          />
        </div>
      </div>
    </div>
  );
}

export default function EditorialHero() {
  const { settings: themeSettings, isLoading } = useTheme();

  const heroSettings = useMemo<HeroSettings>(
    () => ({
      heroEyebrowText: themeSettings?.heroEyebrowText || defaultSettings.heroEyebrowText,
      heroEyebrowDotColor: themeSettings?.heroEyebrowDotColor || defaultSettings.heroEyebrowDotColor,
      heroHeadlineLine1: themeSettings?.heroHeadlineLine1 || defaultSettings.heroHeadlineLine1,
      heroHeadlineHighlight1:
        themeSettings?.heroHeadlineHighlight1 || defaultSettings.heroHeadlineHighlight1,
      heroHeadlineLine2: themeSettings?.heroHeadlineLine2 || defaultSettings.heroHeadlineLine2,
      heroHeadlineHighlight2:
        themeSettings?.heroHeadlineHighlight2 || defaultSettings.heroHeadlineHighlight2,
      heroSubcopyLine1: themeSettings?.heroSubcopyLine1 || defaultSettings.heroSubcopyLine1,
      heroSubcopyLine2: themeSettings?.heroSubcopyLine2 || defaultSettings.heroSubcopyLine2,
      heroCtaText: themeSettings?.heroCtaText || defaultSettings.heroCtaText,
      heroCtaLink: themeSettings?.heroCtaLink || defaultSettings.heroCtaLink,
      heroSecondaryCtaText:
        themeSettings?.heroSecondaryCtaText || defaultSettings.heroSecondaryCtaText,
      heroSecondaryCtaLink:
        themeSettings?.heroSecondaryCtaLink || defaultSettings.heroSecondaryCtaLink,
    }),
    [themeSettings]
  );

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  const heroRef = useRef<HTMLElement>(null);
  const modelAnchorRef = useRef<HTMLDivElement>(null);
  const pointerNormRef = useRef<PointerNormalized>({ x: 0, y: 0 });

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  const isReducedMotion = prefersReducedMotion || (themeSettings?.reducedMotion ?? false);

  // Synchronized entrance animation across both Base & Clear Lens layers
  useEffect(() => {
    if (isLoading || !heroRef.current || isReducedMotion) return;

    const ctx = gsap.context(() => {
      const eyebrows = heroRef.current!.querySelectorAll('[data-hero-anim="eyebrow"]');
      const headlines = heroRef.current!.querySelectorAll('[data-hero-anim="headline"]');
      const subcopies = heroRef.current!.querySelectorAll('[data-hero-anim="subcopy"]');
      const ctas = heroRef.current!.querySelectorAll('[data-hero-anim="ctas"]');
      const models = heroRef.current!.querySelectorAll('[data-hero-anim="model"]');

      if (eyebrows.length) {
        gsap.fromTo(
          eyebrows,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.75, ease: 'power4.out', delay: 0.08 }
        );
      }

      if (headlines.length) {
        gsap.fromTo(
          headlines,
          { yPercent: 100, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.95, ease: 'power4.out', stagger: 0.08, delay: 0.16 }
        );
      }

      if (subcopies.length) {
        gsap.fromTo(
          subcopies,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: 0.36 }
        );
      }

      if (ctas.length) {
        gsap.fromTo(
          ctas,
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: 0.48 }
        );
      }

      if (models.length) {
        gsap.fromTo(
          models,
          { opacity: 0, scale: 0.94, y: 24 },
          { opacity: 1, scale: 1, y: 0, duration: 1.05, ease: 'power4.out', delay: 0.22 }
        );
      }
    }, heroRef);

    return () => ctx.revert();
  }, [isLoading, isReducedMotion]);

  // 60fps requestAnimationFrame lerp loop updating CSS variables directly (zero React re-renders)
  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;

    const coarsePointerQuery = window.matchMedia('(hover: none), (pointer: coarse)');
    let isTouchDevice = coarsePointerQuery.matches;

    const getIdleAnchor = () => {
      const heroRect = heroEl.getBoundingClientRect();
      const modelRect = modelAnchorRef.current?.getBoundingClientRect();

      if (modelRect && modelRect.width > 0 && heroRect.width > 0) {
        return {
          x: modelRect.left - heroRect.left + modelRect.width * 0.5,
          y: modelRect.top - heroRect.top + modelRect.height * 0.48,
        };
      }

      const isDesktop = heroRect.width >= 1024;
      return {
        x: heroRect.width * (isDesktop ? 0.74 : 0.5),
        y: heroRect.height * (isDesktop ? 0.48 : 0.7),
      };
    };

    const initialAnchor = getIdleAnchor();
    const current = { x: initialAnchor.x, y: initialAnchor.y };
    const target = { x: initialAnchor.x, y: initialAnchor.y };
    let currentRadius = 140;
    let isMouseHovering = false;
    let lastTime = performance.now();
    let rafId = 0;

    // Seed initial CSS custom properties immediately
    heroEl.style.setProperty('--mouse-x', `${current.x.toFixed(2)}px`);
    heroEl.style.setProperty('--mouse-y', `${current.y.toFixed(2)}px`);
    heroEl.style.setProperty('--lens-radius', `${currentRadius}px`);

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || isTouchDevice) return;
      const rect = heroEl.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      target.x = x;
      target.y = y;
      isMouseHovering = true;

      if (rect.width > 0 && rect.height > 0) {
        pointerNormRef.current.x = Math.max(-1, Math.min(1, (x / rect.width) * 2 - 1));
        pointerNormRef.current.y = Math.max(-1, Math.min(1, (y / rect.height) * 2 - 1));
      }
    };

    const onPointerLeave = () => {
      isMouseHovering = false;
    };

    const onPointerQueryChange = (e: MediaQueryListEvent) => {
      isTouchDevice = e.matches;
      if (isTouchDevice) {
        isMouseHovering = false;
      }
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now * 0.001;

      if (isTouchDevice || !isMouseHovering) {
        const anchor = getIdleAnchor();
        const driftX = isReducedMotion ? 0 : Math.sin(t * 0.72) * 26;
        const driftY = isReducedMotion ? 0 : Math.cos(t * 0.56) * 20;
        target.x = anchor.x + driftX;
        target.y = anchor.y + driftY;

        if (!isReducedMotion) {
          pointerNormRef.current.x = Math.sin(t * 0.52) * 0.25;
          pointerNormRef.current.y = Math.cos(t * 0.44) * 0.16;
        }
      }

      const targetRadius =
        isTouchDevice && !isReducedMotion
          ? 136 + Math.sin(t * 1.15) * 12
          : !isMouseHovering && !isReducedMotion
            ? 140 + Math.sin(t * 1.05) * 8
            : 140;

      const lerpFactor = isReducedMotion ? 1 : 1 - Math.pow(1 - 0.14, dt * 60);
      current.x += (target.x - current.x) * lerpFactor;
      current.y += (target.y - current.y) * lerpFactor;
      currentRadius += (targetRadius - currentRadius) * lerpFactor;

      heroEl.style.setProperty('--mouse-x', `${current.x.toFixed(2)}px`);
      heroEl.style.setProperty('--mouse-y', `${current.y.toFixed(2)}px`);
      heroEl.style.setProperty('--lens-radius', `${currentRadius.toFixed(2)}px`);

      rafId = requestAnimationFrame(tick);
    };

    heroEl.addEventListener('pointermove', onPointerMove, { passive: true });
    heroEl.addEventListener('pointerleave', onPointerLeave, { passive: true });
    coarsePointerQuery.addEventListener('change', onPointerQueryChange);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      heroEl.removeEventListener('pointermove', onPointerMove);
      heroEl.removeEventListener('pointerleave', onPointerLeave);
      coarsePointerQuery.removeEventListener('change', onPointerQueryChange);
    };
  }, [isLoading, isReducedMotion]);

  if (isLoading) {
    return (
      <section
        ref={heroRef}
        id="hero"
        className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#030303]"
      >
        <div className="absolute inset-0 grid-pattern opacity-15 pointer-events-none" />
        <div className="relative z-10 text-center animate-pulse">
          <div className="h-3 w-48 bg-white/10 rounded mx-auto mb-4" />
          <div className="h-10 w-96 max-w-[80vw] bg-white/10 rounded mx-auto mb-2" />
          <div className="h-10 w-80 max-w-[70vw] bg-white/10 rounded mx-auto mb-8" />
          <div className="h-6 w-64 bg-white/10 rounded mx-auto" />
        </div>
      </section>
    );
  }

  const primaryColor = themeSettings?.themePrimaryColor || '#c4ff00';
  const accentColor = themeSettings?.themeAccentColor || '#c4ff00';

  return (
    <section
      ref={heroRef}
      id="hero"
      aria-label="Hero introduction"
      className="hero-lens-section relative overflow-hidden min-h-screen flex items-center justify-center bg-[#030303]"
      style={
        {
          '--accent-primary': primaryColor,
          '--accent-secondary': accentColor,
        } as React.CSSProperties
      }
    >
      {/* ======================================================= */}
      {/* BOTTOM LAYER: Default / Grainy, Dithered & Blurred State */}
      {/* ======================================================= */}
      <div className="relative z-10 w-full min-h-screen flex items-center">
        {/* Blurred + Monochrome Brutalist Content & 3D Scene */}
        <div className="hero-grainy-content relative w-full min-h-screen flex items-center">
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `radial-gradient(ellipse at 72% 45%, ${primaryColor}18 0%, transparent 55%),
                           radial-gradient(ellipse at 25% 75%, rgba(255,255,255,0.04) 0%, transparent 50%)`,
            }}
          />
          <div className="absolute inset-0 grid-pattern opacity-20 pointer-events-none" />

          <HeroContentLayer
            variant="base"
            heroSettings={heroSettings}
            primaryColor={primaryColor}
            accentColor={accentColor}
            pointerNormRef={pointerNormRef}
            reducedMotion={isReducedMotion}
            modelAnchorRef={modelAnchorRef}
          />
        </div>

        {/* Dithered Halftone Matrix Overlay */}
        <div className="hero-dither-halftone absolute inset-0 pointer-events-none z-10" />

        {/* Heavy Monochrome Stipple-Grain Noise Overlay */}
        <div className="hero-stipple-noise absolute inset-0 pointer-events-none z-10" />

        {/* Edge Vignette for Brutalist Depth */}
        <div
          className="absolute inset-0 pointer-events-none z-10"
          style={{
            background:
              'radial-gradient(ellipse at center, transparent 45%, rgba(3,3,3,0.72) 100%)',
          }}
        />
      </div>

      {/* ======================================================= */}
      {/* TOP LAYER: Revealed / Sharp Full-Color Optical Lens     */}
      {/* ======================================================= */}
      <div
        aria-hidden="true"
        className="hero-clear-lens-layer absolute inset-0 z-20 pointer-events-none select-none flex items-center bg-[#030303]"
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at 72% 45%, ${primaryColor}24 0%, transparent 58%),
                         radial-gradient(ellipse at 28% 35%, ${accentColor}12 0%, transparent 52%)`,
          }}
        />
        <div className="absolute inset-0 grid-pattern opacity-25 pointer-events-none" />

        <HeroContentLayer
          variant="lens"
          heroSettings={heroSettings}
          primaryColor={primaryColor}
          accentColor={accentColor}
          pointerNormRef={pointerNormRef}
          reducedMotion={isReducedMotion}
        />
      </div>

      {/* ======================================================= */}
      {/* CIRCULAR OPTICAL LENS RING & SPECULAR GLINT             */}
      {/* ======================================================= */}
      <div
        aria-hidden="true"
        className="hero-lens-ring absolute z-30 pointer-events-none flex items-center justify-center"
      >
        {/* Minimal Precision Center Reticle Dot */}
        <span
          className="w-1.5 h-1.5 rounded-full"
          style={{
            backgroundColor: primaryColor,
            boxShadow: `0 0 10px ${primaryColor}`,
            opacity: 0.8,
          }}
        />

        {/* Subtle Augmented Rim Ticks (N / E / S / W) */}
        <span className="hidden md:block absolute top-2 left-1/2 -translate-x-1/2 w-[1px] h-2 bg-white/35" />
        <span className="hidden md:block absolute bottom-2 left-1/2 -translate-x-1/2 w-[1px] h-2 bg-white/35" />
        <span className="hidden md:block absolute left-2 top-1/2 -translate-y-1/2 h-[1px] w-2 bg-white/35" />
        <span className="hidden md:block absolute right-2 top-1/2 -translate-y-1/2 h-[1px] w-2 bg-white/35" />
      </div>

      {/* Scroll Indicator */}
      <div
        aria-hidden="true"
        className="absolute bottom-7 left-1/2 -translate-x-1/2 z-30 pointer-events-none flex flex-col items-center gap-2 text-gray-400/70"
      >
        <span className="text-[10px] font-mono tracking-[0.3em] uppercase">Scroll</span>
        <div
          className="w-[1px] h-8"
          style={{
            background: `linear-gradient(to bottom, ${primaryColor}, transparent)`,
          }}
        />
      </div>
    </section>
  );
}
