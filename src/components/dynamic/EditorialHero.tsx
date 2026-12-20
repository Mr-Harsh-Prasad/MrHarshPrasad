'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Sparkles, MoveDown } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import MagneticGlowButton from '@/components/ui/MagneticGlowButton';
import SplitText from '@/components/ui/SplitText';

gsap.registerPlugin(ScrollTrigger);

/* Layout effect on the client (no paint flash), plain effect on the server. */
const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/* WebGL never touches SSR — the canvas is mounted client-side only. */
const HeroStage = dynamic(() => import('@/components/3d/HeroStage'), {
  ssr: false,
  loading: () => null,
});

interface HeroSettings {
  heroEyebrowText: string;
  heroEyebrowDotColor: string;
  heroHeadlineLine1: string;
  heroHeadlineHighlight1: string;
  heroHeadlineLine2: string;
  heroHeadlineHighlight2: string;
  heroCenterpieceUrl: string;
  heroCenterpieceAlt: string;
  heroSubcopyLine1: string;
  heroSubcopyLine2: string;
  heroCtaText: string;
  heroCtaLink: string;
  heroSecondaryCtaText: string;
  heroSecondaryCtaLink: string;
  marqueeItems: string[];
}

const fallbackSettings: HeroSettings = {
  heroEyebrowText: 'Full-Stack Engineer & Creative Developer',
  heroEyebrowDotColor: '#ccff00',
  heroHeadlineLine1: 'Engineered by',
  heroHeadlineHighlight1: 'logic',
  heroHeadlineLine2: 'Crafted for',
  heroHeadlineHighlight2: 'humans',
  heroCenterpieceUrl: '',
  heroCenterpieceAlt: 'Interactive centerpiece',
  heroSubcopyLine1: 'Building performant, accessible web experiences',
  heroSubcopyLine2: 'with modern tech & thoughtful design',
  heroCtaText: 'View Projects',
  heroCtaLink: '#projects',
  heroSecondaryCtaText: 'Get in Touch',
  heroSecondaryCtaLink: '#contact',
  marqueeItems: ['Java', 'Spring Boot', 'Next.js', 'PostgreSQL', 'GSAP', 'TypeScript'],
};

export default function EditorialHero() {
  const { settings } = useTheme();
  const heroRef = useRef<HTMLElement>(null);
  const modelAnchorRef = useRef<HTMLDivElement>(null);
  const pointerNormRef = useRef({ x: 0, y: 0 });
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const hero: HeroSettings = {
    heroEyebrowText: settings?.heroEyebrowText || fallbackSettings.heroEyebrowText,
    heroEyebrowDotColor: settings?.heroEyebrowDotColor || fallbackSettings.heroEyebrowDotColor,
    heroHeadlineLine1: settings?.heroHeadlineLine1 || fallbackSettings.heroHeadlineLine1,
    heroHeadlineHighlight1: settings?.heroHeadlineHighlight1 || fallbackSettings.heroHeadlineHighlight1,
    heroHeadlineLine2: settings?.heroHeadlineLine2 || fallbackSettings.heroHeadlineLine2,
    heroHeadlineHighlight2: settings?.heroHeadlineHighlight2 || fallbackSettings.heroHeadlineHighlight2,
    heroCenterpieceUrl: settings?.heroCenterpieceUrl || fallbackSettings.heroCenterpieceUrl,
    heroCenterpieceAlt: settings?.heroCenterpieceAlt || fallbackSettings.heroCenterpieceAlt,
    heroSubcopyLine1: settings?.heroSubcopyLine1 || fallbackSettings.heroSubcopyLine1,
    heroSubcopyLine2: settings?.heroSubcopyLine2 || fallbackSettings.heroSubcopyLine2,
    heroCtaText: settings?.heroCtaText || fallbackSettings.heroCtaText,
    heroCtaLink: settings?.heroCtaLink || fallbackSettings.heroCtaLink,
    heroSecondaryCtaText: settings?.heroSecondaryCtaText || fallbackSettings.heroSecondaryCtaText,
    heroSecondaryCtaLink: settings?.heroSecondaryCtaLink || fallbackSettings.heroSecondaryCtaLink,
    marqueeItems:
      settings?.marqueeItems && settings.marqueeItems.length > 0
        ? settings.marqueeItems
        : fallbackSettings.marqueeItems,
  };

  const primaryColor = settings?.themePrimaryColor || '#ccff00';
  const accentColor = settings?.themeAccentColor || '#88ff00';
  const secondaryColor = settings?.themeSecondaryColor || '#00ffcc';

  /* ── Reduced motion watcher ─────────────────────────────────────────── */
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  /* ── Optical lens: lerped rAF loop writing CSS variables only ───────── */
  useEffect(() => {
    const section = heroRef.current;
    if (!section) return;

    const coarse = window.matchMedia('(hover: none), (pointer: coarse)');
    let isTouch = coarse.matches;
    let hovering = false;
    let frame = 0;
    let last = performance.now();

    const anchor = () => {
      const rect = section.getBoundingClientRect();
      const model = modelAnchorRef.current?.getBoundingClientRect();
      if (model && model.width > 0 && rect.width > 0) {
        return {
          x: model.left - rect.left + model.width * 0.5,
          y: model.top - rect.top + model.height * 0.45,
        };
      }
      return {
        x: rect.width * (rect.width >= 1024 ? 0.7 : 0.5),
        y: rect.height * (rect.width >= 1024 ? 0.45 : 0.62),
      };
    };

    const start = anchor();
    const current = { x: start.x, y: start.y };
    const target = { x: start.x, y: start.y };
    let radius = 168;
    let radiusTarget = 168;

    section.style.setProperty('--mouse-x', `${current.x}px`);
    section.style.setProperty('--mouse-y', `${current.y}px`);
    section.style.setProperty('--lens-radius', `${radius}px`);

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || isTouch) return;
      const rect = section.getBoundingClientRect();
      target.x = event.clientX - rect.left;
      target.y = event.clientY - rect.top;
      hovering = true;

      if (rect.width && rect.height) {
        pointerNormRef.current.x = Math.max(-1, Math.min(1, (target.x / rect.width) * 2 - 1));
        pointerNormRef.current.y = Math.max(-1, Math.min(1, (target.y / rect.height) * 2 - 1));
      }
    };

    const onLeave = () => {
      hovering = false;
    };

    const onCoarseChange = (event: MediaQueryListEvent) => {
      isTouch = event.matches;
      if (isTouch) hovering = false;
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const t = now * 0.001;

      if (isTouch || !hovering) {
        const idle = anchor();
        target.x = idle.x + (prefersReducedMotion ? 0 : Math.sin(t * 0.6) * 34);
        target.y = idle.y + (prefersReducedMotion ? 0 : Math.cos(t * 0.48) * 26);
        if (hovering && !prefersReducedMotion) {
          pointerNormRef.current.x = Math.sin(t * 0.4) * 0.18;
          pointerNormRef.current.y = Math.cos(t * 0.33) * 0.12;
        }
      }

      radiusTarget =
        isTouch || !hovering
          ? 168 + (prefersReducedMotion ? 0 : Math.sin(t * 0.9) * 12)
          : 168;

      const lerp = prefersReducedMotion ? 1 : 1 - Math.pow(1 - 0.13, dt * 60);
      current.x += (target.x - current.x) * lerp;
      current.y += (target.y - current.y) * lerp;
      radius += (radiusTarget - radius) * lerp;

      section.style.setProperty('--mouse-x', `${current.x.toFixed(2)}px`);
      section.style.setProperty('--mouse-y', `${current.y.toFixed(2)}px`);
      section.style.setProperty('--lens-radius', `${radius.toFixed(2)}px`);

      frame = requestAnimationFrame(tick);
    };

    section.addEventListener('pointermove', onMove, { passive: true });
    section.addEventListener('pointerleave', onLeave, { passive: true });
    coarse.addEventListener('change', onCoarseChange);
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      section.removeEventListener('pointermove', onMove);
      section.removeEventListener('pointerleave', onLeave);
      coarse.removeEventListener('change', onCoarseChange);
    };
  }, [prefersReducedMotion]);

  /* ── Kinetic entrance + scroll-driven exit ──────────────────────────── */
  useIsoLayoutEffect(() => {
    const section = heroRef.current;
    if (!section || prefersReducedMotion) return;

    const pick = (selector: string) => Array.from(section.querySelectorAll<HTMLElement>(selector));

    const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });

    tl.from(pick('[data-hero="eyebrow"]'), { y: 22, opacity: 0, duration: 1.1 })
      .from(pick('[data-hero="hl"]'), { yPercent: 70, opacity: 0, rotate: 5, duration: 1.3, stagger: 0.12 }, 0.35)
      .from(pick('[data-hero="subcopy"]'), { y: 26, opacity: 0, filter: 'blur(10px)', duration: 1 }, 0.55)
      .from(pick('[data-hero="ctas"] > *'), { y: 24, opacity: 0, duration: 0.9, stagger: 0.09 }, 0.7)
      .from(pick('[data-hero="meta"]'), { y: 18, opacity: 0, duration: 0.9 }, 0.85)
      .from(
        pick('[data-hero="stage"]'),
        { opacity: 0, scale: 0.92, filter: 'blur(14px)', duration: 1.6, ease: 'power3.out' },
        0.1
      )
      .from(pick('[data-hero="hud"] > *'), { opacity: 0, y: 14, duration: 0.8, stagger: 0.08 }, 0.8)
      .from(pick('[data-hero="ticker"]'), { opacity: 0, y: 20, duration: 1 }, 0.9)
      .from(pick('[data-hero="scroll-cue"]'), { opacity: 0, y: 12, duration: 0.8 }, 1);

    /* Underline draws itself under the first highlighted word */
    const underline = section.querySelector('[data-hero="underline"]');
    if (underline) {
      tl.fromTo(
        underline,
        { strokeDasharray: 1, strokeDashoffset: 1 },
        { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' },
        0.9
      );
    }

    /* Scroll exit: content drifts up + blurs, stage parallaxes deeper */
    const scrollCtx = gsap.context(() => {
      gsap.to('[data-hero="content"]', {
        yPercent: -14,
        opacity: 0.15,
        filter: 'blur(6px)',
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      });

      gsap.to('[data-hero="stage"]', {
        yPercent: 12,
        scale: 1.08,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8,
        },
      });
    }, section);

    /* Hold the choreography until the title card has lifted. */
    let started = false;
    let timer = 0;

    const start = () => {
      if (started) return;
      started = true;
      tl.play();
    };

    if (window.__hpIntroDone) {
      timer = window.setTimeout(start, 80);
    } else {
      window.addEventListener('hp:intro-done', start, { once: true });
      timer = window.setTimeout(start, 3000);
    }

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('hp:intro-done', start);
      tl.kill();
      scrollCtx.revert();
    };
  }, [prefersReducedMotion, hero.heroHeadlineLine1, hero.heroHeadlineLine2]);

  return (
    <section
      ref={heroRef}
      id="hero"
      aria-label="Introduction"
      data-cursor="lens"
      className="cinematic-hero"
      style={
        {
          '--accent-primary': primaryColor,
          '--accent-secondary': secondaryColor,
          '--accent-tertiary': accentColor,
        } as React.CSSProperties
      }
    >
      {/* ── ATMOSPHERE: blurred base + razor-sharp lens reveal ─────────── */}
      <div className="hero-atmosphere" aria-hidden="true">
        <div className="hero-atmosphere__base">
          <div className="hero-grid-lines" />
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(46% 54% at 72% 44%, ${primaryColor}2e 0%, transparent 62%),
                           radial-gradient(42% 50% at 22% 66%, ${secondaryColor}1f 0%, transparent 66%)`,
            }}
          />
          <div className="absolute inset-0 hero-dither-halftone opacity-40" />
        </div>

        <div className="hero-atmosphere__sharp">
          <div className="hero-atmosphere__sharp-inner" />
          <div className="hero-grid-lines" />
          <div className="hero-orbit hero-orbit--2 opacity-70" />
        </div>

        {/* Animated orbital rings live outside the blurred layer (no per-frame re-blur) */}
        <div className="hero-orbit hero-orbit--1" />
        <div className="hero-orbit hero-orbit--2" />
        <div className="hero-orbit hero-orbit--3" />

        {/* top/bottom cinema falloff */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, rgba(3,3,3,0.92) 0%, rgba(3,3,3,0.05) 26%, rgba(3,3,3,0.12) 70%, #030303 100%)',
          }}
        />
      </div>

      {/* Lens aperture ring (tracks the pointer) */}
      <div className="hero-lens-edge" aria-hidden="true">
        <span
          className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: primaryColor, boxShadow: `0 0 12px ${primaryColor}` }}
        />
        <span className="absolute left-1/2 top-2 h-2 w-px -translate-x-1/2 bg-white/40" />
        <span className="absolute left-1/2 bottom-2 h-2 w-px -translate-x-1/2 bg-white/40" />
        <span className="absolute left-2 top-1/2 h-px w-2 -translate-y-1/2 bg-white/40" />
        <span className="absolute right-2 top-1/2 h-px w-2 -translate-y-1/2 bg-white/40" />
      </div>

      {/* ── 3D STAGE (single performant canvas, non-interactive) ───────── */}
      <div ref={modelAnchorRef} data-hero="stage" className="hero-stage-canvas">
        <HeroStage
          pointerRef={pointerNormRef}
          accentColor={primaryColor}
          secondaryColor={secondaryColor}
          reducedMotion={prefersReducedMotion}
          modelUrl={hero.heroCenterpieceUrl}
        />
      </div>

      {/* ── CONTENT ────────────────────────────────────────────────────── */}
      <div
        data-hero="content"
        className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-[1400px] flex-col justify-center px-6 pb-32 pt-32 sm:px-10 lg:px-14 lg:pb-36"
      >
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8 xl:col-span-7">
            {/* Eyebrow */}
            <div data-hero="eyebrow" className="mb-8 flex flex-wrap items-center gap-3">
              <span className="glass-pill">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ background: hero.heroEyebrowDotColor, boxShadow: `0 0 10px ${hero.heroEyebrowDotColor}` }}
                />
                {hero.heroEyebrowText}
              </span>
              <span className="hidden font-mono text-[10px] uppercase tracking-[0.35em] text-white/30 sm:inline">
                Portfolio / 2026
              </span>
            </div>

            {/* Kinetic headline */}
            <h1
              className="fluid-heading heading-godray heading-godray--hero depth-text mb-7 flex flex-col gap-1 text-[clamp(2.7rem,7.4vw,6.4rem)] font-normal leading-[0.92] tracking-[-0.03em]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <span className="flex flex-wrap items-baseline gap-x-4">
                <SplitText text={hero.heroHeadlineLine1} mode="words" delay={0.25} stagger={0.07} />
                <span className="relative inline-block">
                  <span
                    data-hero="hl"
                    className="chromatic-hover italic"
                    style={{
                      fontFamily: 'Georgia, "Times New Roman", serif',
                      color: primaryColor,
                      WebkitTextFillColor: primaryColor,
                      textShadow: `0 0 42px ${primaryColor}66`,
                    }}
                  >
                    {hero.heroHeadlineHighlight1}
                  </span>
                  <svg
                    className="pointer-events-none absolute -bottom-2 left-0 w-full"
                    height="10"
                    viewBox="0 0 300 10"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      data-hero="underline"
                      d="M2 7C58 2 118 2 178 5s78 3 120-2"
                      pathLength={1}
                      fill="none"
                      stroke={primaryColor}
                      strokeWidth="2"
                      strokeLinecap="round"
                      opacity="0.85"
                    />
                  </svg>
                </span>
              </span>

              <span className="flex flex-wrap items-baseline gap-x-4">
                <SplitText text={hero.heroHeadlineLine2} mode="words" delay={0.4} stagger={0.07} />
                <span
                  data-hero="hl"
                  className="chromatic-hover italic"
                  style={{
                    fontFamily: 'Georgia, "Times New Roman", serif',
                    color: secondaryColor,
                    WebkitTextFillColor: secondaryColor,
                    textShadow: `0 0 42px ${secondaryColor}59`,
                  }}
                >
                  {hero.heroHeadlineHighlight2}
                </span>
                <span style={{ color: primaryColor, WebkitTextFillColor: primaryColor }}>.</span>
              </span>
            </h1>

            {/* Subcopy */}
            <div
              data-hero="subcopy"
              className="mb-9 max-w-xl space-y-1 text-[clamp(0.95rem,1.35vw,1.12rem)] leading-relaxed"
            >
              <p className="font-medium text-white/85">{hero.heroSubcopyLine1}</p>
              <p className="text-white/45">{hero.heroSubcopyLine2}</p>
            </div>

            {/* CTAs */}
            <div data-hero="ctas" className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <MagneticGlowButton
                href={hero.heroCtaLink}
                variant="primary"
                cursorLabel="Explore"
                icon={<ArrowUpRight className="h-4 w-4" strokeWidth={2.6} />}
              >
                {hero.heroCtaText}
              </MagneticGlowButton>

              <MagneticGlowButton
                href={hero.heroSecondaryCtaLink}
                variant="ghost"
                cursorLabel="Talk"
                icon={<Sparkles className="h-4 w-4" style={{ color: primaryColor }} />}
              >
                {hero.heroSecondaryCtaText}
              </MagneticGlowButton>
            </div>

            {/* Meta strip */}
            <div
              data-hero="meta"
              className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-white/[0.07] pt-6"
            >
              {hero.marqueeItems.slice(0, 3).map((item, index) => (
                <span key={`${item}-${index}`} className="flex items-center gap-2.5">
                  <span className="font-mono text-[9px] text-white/25">0{index + 1}</span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/55">{item}</span>
                </span>
              ))}
              <span className="ml-auto hidden items-center gap-2 font-mono text-[9px] uppercase tracking-[0.3em] text-white/30 md:flex">
                <span className="h-1 w-1 animate-pulse rounded-full" style={{ background: primaryColor }} />
                Available for work
              </span>
            </div>
          </div>

          {/* Right rail — glass HUD that frames the sculpture */}
          <div data-hero="hud" className="relative hidden lg:col-span-4 lg:block xl:col-span-5">
            <div className="flex h-[420px] flex-col items-end justify-between py-6">
              <div className="glass-pill self-end">OBJ // {hero.heroCenterpieceAlt}</div>

              <div className="flex flex-col items-end gap-2 text-right">
                <span className="hero-hud-label">Real-time WebGL · Bust</span>
                <span className="hero-hud-label">Rim-lit · {primaryColor.toUpperCase()}</span>
                <span className="hero-hud-label">Petals / instanced ×26</span>
              </div>
            </div>

            {/* Brutalist reticles */}
            <div className="pointer-events-none absolute inset-0">
              {(['top-0 left-0 border-t border-l', 'top-0 right-0 border-t border-r', 'bottom-0 left-0 border-b border-l', 'bottom-0 right-0 border-b border-r'] as const).map(
                (pos) => (
                  <span
                    key={pos}
                    className={`absolute h-5 w-5 ${pos}`}
                    style={{ borderColor: 'rgba(255,255,255,0.18)' }}
                  />
                )
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Scroll cue */}
      <div
        data-hero="scroll-cue"
        className="pointer-events-none absolute bottom-24 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex"
        aria-hidden="true"
      >
        <span className="font-mono text-[9px] uppercase tracking-[0.4em] text-white/35">Scroll</span>
        <MoveDown className="h-3.5 w-3.5 animate-bounce text-white/40" />
      </div>

      {/* Bottom ticker */}
      <div data-hero="ticker" className="hero-ticker absolute inset-x-0 bottom-0 z-20">
        <div className="hero-ticker__track" aria-hidden="true">
          {[0, 1].map((dupe) => (
            <span key={dupe} className="inline-flex items-center gap-10 pr-10">
              {hero.marqueeItems.map((item, index) => (
                <span key={`${dupe}-${item}-${index}`} className="inline-flex items-center gap-10">
                  <span className="font-mono text-[10px] uppercase tracking-[0.32em] text-white/40">{item}</span>
                  <span className="h-1 w-1 rounded-full" style={{ background: `${primaryColor}80` }} />
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
