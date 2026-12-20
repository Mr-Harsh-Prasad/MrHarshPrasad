'use client';

/**
 * EditorialHero — "SIGNAL / PORTRAIT"
 *
 * A studio title-card built from scratch: a masked-word editorial headline that
 * overlaps a live WebGL scan portrait, a telemetry HUD, a live IST clock and a
 * three-second opening sequence (blinds → counter → flare → type → stage).
 *
 * Every value comes from the admin settings with the same fallback chain as
 * before, so `/admin` still drives the words, links and 3D centerpiece.
 */

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, ArrowDown, Sparkles } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import MagneticGlowButton from '@/components/ui/MagneticGlowButton';

gsap.registerPlugin(ScrollTrigger);

/* Real layout effect on the client, plain effect during SSR (no hydration warning). */
const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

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

const MONOGRAM = 'HP';

/* Masked, word-by-word reveal container. */
function MaskedWords({ text, tone = 'ink' }: { text: string; tone?: 'ink' | 'accent' }) {
  return (
    <>
      {text.split(' ').map((word, index) => (
        <span className="hx-word-mask" key={`${word}-${index}`}>
          <span className={`hx-word hx-word--${tone}`} data-hx="word">
            {word}
          </span>
        </span>
      ))}
    </>
  );
}

export default function EditorialHero() {
  const { settings } = useTheme();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const pointerNormRef = useRef({ x: 0, y: 0 });

  const [reducedMotion, setReducedMotion] = useState(false);
  const [stageLive, setStageLive] = useState(false);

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

  /* ── Reduced motion ─────────────────────────────────────────────────── */
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  /* ── Live IST clock (real data, not decoration) ─────────────────────── */
  useEffect(() => {
    const format = () =>
      new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
        timeZone: 'Asia/Kolkata',
      }).format(new Date());

    const tick = () => {
      if (clockRef.current) clockRef.current.textContent = format();
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  /* ── Pointer parallax: CSS variables only, rAF throttled ───────────── */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let frame = 0;
    let latest = { x: 0, y: 0 };

    const apply = () => {
      frame = 0;
      section.style.setProperty('--hx-px', latest.x.toFixed(4));
      section.style.setProperty('--hx-py', latest.y.toFixed(4));
      pointerNormRef.current.x = latest.x;
      pointerNormRef.current.y = latest.y;
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = section.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      latest = {
        x: Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1)),
        y: Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1)),
      };
      if (!frame) frame = requestAnimationFrame(apply);
    };

    const onLeave = () => {
      latest = { x: 0, y: 0 };
      if (!frame) frame = requestAnimationFrame(apply);
    };

    section.addEventListener('pointermove', onMove, { passive: true });
    section.addEventListener('pointerleave', onLeave, { passive: true });

    return () => {
      if (frame) cancelAnimationFrame(frame);
      section.removeEventListener('pointermove', onMove);
      section.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  /* ── Opening sequence + scroll exit ─────────────────────────────────── */
  useIsoLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray<HTMLElement>('[data-hx="word"]');
      const brackets = gsap.utils.toArray<HTMLElement>('[data-hx="bracket"]');

      /* Initial states are set in the same frame as the tweens that clear them. */
      gsap.set(words, { yPercent: 118, rotate: 5, opacity: 0 });
      gsap.set('[data-hx="meta"], [data-hx="cta"], [data-hx="hud-row"], [data-hx="bar-item"]', {
        y: 26,
        opacity: 0,
      });
      gsap.set(brackets, { scaleX: 0, scaleY: 0, opacity: 0 });
      gsap.set('[data-hx="stage"]', { opacity: 0, scale: 1.12, filter: 'blur(18px)' });
      gsap.set('[data-hx="curtain-label"]', { opacity: 0 });

      const tl = gsap.timeline({
        defaults: { ease: 'expo.out' },
        onStart: () => setStageLive(true),
      });

      /* 1 — curtain counter */
      const counter = { value: 0 };
      tl.to(
        counter,
        {
          value: 100,
          duration: 1.1,
          ease: 'power2.inOut',
          onUpdate() {
            if (counterRef.current) {
              counterRef.current.textContent = String(Math.round(counter.value)).padStart(3, '0');
            }
          },
        },
        0
      )
        .fromTo('[data-hx="flare"]', { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 1.2, ease: 'power3.inOut' }, 0.1)
        .fromTo('[data-hx="curtain-label"]', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.8 }, 0.25)
        .to('[data-hx="curtain-label"]', { opacity: 0, duration: 0.35 }, 1.15)
        .to('[data-hx="flare"]', { opacity: 0, duration: 0.5, ease: 'power2.out' }, 1.1)

        /* 2 — blinds lift */
        .to(
          '[data-hx="blind"]',
          { yPercent: -101, duration: 1.05, stagger: 0.07, ease: 'expo.inOut' },
          1.05
        )
        .to(counterRef.current, { opacity: 0, duration: 0.4 }, 1.15)
        .set('[data-hx="curtain"]', { pointerEvents: 'none' })

        /* 3 — type assembles */
        .to(words, { yPercent: 0, rotate: 0, opacity: 1, duration: 1.15, stagger: 0.045 }, 1.25)
        .to('[data-hx="bar-item"]', { y: 0, opacity: 1, duration: 0.9, stagger: 0.06 }, 1.35)
        .to('[data-hx="meta"]', { y: 0, opacity: 1, duration: 0.9 }, 1.7)
        .to('[data-hx="cta"]', { y: 0, opacity: 1, duration: 0.85, stagger: 0.08 }, 1.8)
        .to('[data-hx="hud-row"]', { y: 0, opacity: 1, duration: 0.8, stagger: 0.07 }, 1.85)
        .to(brackets, { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.7, stagger: 0.04 }, 1.9)

        /* 4 — stage blooms in last */
        .to('[data-hx="stage"]', { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 1.6, ease: 'power3.out' }, 1.05)
        .fromTo(
          '[data-hx="stage-mask"]',
          { clipPath: 'circle(0% at 62% 46%)' },
          { clipPath: 'circle(120% at 62% 46%)', duration: 1.7, ease: 'power3.inOut' },
          1.0
        );

      /* Scroll exit — the title splits apart, the portrait dives deeper */
      const exit = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      });

      exit
        .to('[data-hx="line-1"]', { xPercent: -8, yPercent: -26, skewY: -2.4, opacity: 0.1, ease: 'none' }, 0)
        .to('[data-hx="line-2"]', { xPercent: 8, yPercent: 14, skewY: 2.4, opacity: 0.1, ease: 'none' }, 0)
        .to('[data-hx="meta-stack"]', { yPercent: -18, opacity: 0, ease: 'none' }, 0)
        .to('[data-hx="hud"]', { opacity: 0, yPercent: -10, ease: 'none' }, 0)
        .to('[data-hx="stage"]', { scale: 1.18, yPercent: 10, opacity: 0.12, ease: 'none' }, 0)
        .to('[data-hx="watermark"]', { yPercent: 12, opacity: 0.02, ease: 'none' }, 0);
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  /* Progress read-out: pure scroll maths, no React state. */
  useEffect(() => {
    const onScroll = () => {
      const el = progressRef.current;
      const section = sectionRef.current;
      if (!el || !section) return;
      const rect = section.getBoundingClientRect();
      const visible = Math.min(1, Math.max(0, 1 - rect.top / Math.max(rect.height, 1)));
      el.style.setProperty('--hx-progress', visible.toFixed(3));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-label="Introduction"
      data-cursor="lens"
      className="hx"
      style={
        {
          '--hx-accent': primaryColor,
          '--hx-secondary': secondaryColor,
          '--hx-tertiary': accentColor,
        } as React.CSSProperties
      }
    >
      {/* ── layered atmosphere ─────────────────────────────────────────── */}
      <div className="hx__backdrop" aria-hidden="true">
        <div className="hx__grid" />
        <div className="hx__glow hx__glow--a" />
        <div className="hx__glow hx__glow--b" />
        <div className="hx__scanlines" />
        <div className="hx__grain" />
        <div className="hx__vignette" />
      </div>

      <div className="hx__watermark" data-hx="watermark" aria-hidden="true">
        {MONOGRAM}
      </div>

      {/* ── 3D stage ───────────────────────────────────────────────────── */}
      <div className="hx__stage" data-hx="stage">
        <div className="hx__stage-mask" data-hx="stage-mask">
          {(stageLive || reducedMotion) && (
            <HeroStage
              pointerRef={pointerNormRef}
              accentColor={primaryColor}
              secondaryColor={secondaryColor}
              reducedMotion={reducedMotion}
              modelUrl={hero.heroCenterpieceUrl}
            />
          )}
        </div>
        <span className="hx__stage-label hx__stage-label--tl">SCAN&nbsp;ID / 001</span>
        <span className="hx__stage-label hx__stage-label--br">
          {hero.heroCenterpieceUrl ? 'CUSTOM&nbsp;MESH' : 'VOLUMETRIC&nbsp;POINTS'}
        </span>
      </div>

      {/* ── frame + rails ──────────────────────────────────────────────── */}
      <div className="hx__frame" aria-hidden="true">
        <span className="hx__bracket hx__bracket--tl" data-hx="bracket" />
        <span className="hx__bracket hx__bracket--tr" data-hx="bracket" />
        <span className="hx__bracket hx__bracket--bl" data-hx="bracket" />
        <span className="hx__bracket hx__bracket--br" data-hx="bracket" />

        <div className="hx__rail hx__rail--left">
          <span>Portfolio 2026</span>
          <span className="hx__rail-line" ref={progressRef} />
          <span>Scroll</span>
        </div>

        <div className="hx__rail hx__rail--right">
          <span>28.61° N</span>
          <span>77.20° E</span>
        </div>
      </div>

      {/* ── top bar ────────────────────────────────────────────────────── */}
      <header className="hx__bar">
        <div className="hx__brand" data-hx="bar-item">
          <span className="hx__brand-mark">
            {MONOGRAM}
            <span className="hx__brand-dot" style={{ background: primaryColor }} />
          </span>
          <span className="hx__brand-role">{hero.heroEyebrowText}</span>
        </div>

        <div className="hx__status" data-hx="bar-item">
          <span className="hx__pulse" style={{ background: hero.heroEyebrowDotColor }} />
          <span>Available for work</span>
          <span className="hx__clock" ref={clockRef}>
            --:--:--
          </span>
          <span className="hx__clock-zone">IST</span>
        </div>
      </header>

      {/* ── headline + copy ────────────────────────────────────────────── */}
      <div className="hx__content">
        <h1
          className="hx__title fluid-heading heading-godray heading-godray--hero"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          <span className="hx__line hx__line--1" data-hx="line-1">
            <MaskedWords text={hero.heroHeadlineLine1} />
            <span className="hx-word-mask">
              <span className="hx-word hx-word--serif" data-hx="word" style={{ color: primaryColor }}>
                {hero.heroHeadlineHighlight1}
              </span>
            </span>
          </span>

          <span className="hx__line hx__line--2" data-hx="line-2">
            <MaskedWords text={hero.heroHeadlineLine2} />
            <span className="hx-word-mask">
              <span className="hx-word hx-word--serif" data-hx="word" style={{ color: secondaryColor }}>
                {hero.heroHeadlineHighlight2}
              </span>
            </span>
            <span className="hx-word-mask">
              <span className="hx-word" data-hx="word" style={{ color: primaryColor }}>
                .
              </span>
            </span>
          </span>
        </h1>

        <div className="hx__meta-stack" data-hx="meta-stack">
          <p className="hx__sub" data-hx="meta">
            {hero.heroSubcopyLine1}
            <span className="hx__sub-dim"> {hero.heroSubcopyLine2}</span>
          </p>

          <div className="hx__ctas">
            <span data-hx="cta">
              <MagneticGlowButton
                href={hero.heroCtaLink}
                variant="primary"
                cursorLabel="Explore"
                icon={<ArrowUpRight className="h-4 w-4" strokeWidth={2.6} />}
              >
                {hero.heroCtaText}
              </MagneticGlowButton>
            </span>
            <span data-hx="cta">
              <MagneticGlowButton
                href={hero.heroSecondaryCtaLink}
                variant="ghost"
                cursorLabel="Talk"
                icon={<Sparkles className="h-4 w-4" style={{ color: primaryColor }} />}
              >
                {hero.heroSecondaryCtaText}
              </MagneticGlowButton>
            </span>
          </div>
        </div>
      </div>

      {/* ── telemetry HUD ──────────────────────────────────────────────── */}
      <aside className="hx__hud" data-hx="hud" aria-hidden="true">
        <div className="hx__hud-head" data-hx="hud-row">
          <span>Object</span>
          <span className="hx__hud-strong">{hero.heroCenterpieceAlt}</span>
        </div>
        {[
          { label: 'Render', value: 'WebGL · realtime' },
          { label: 'Accent', value: primaryColor.toUpperCase() },
          { label: 'Petals', value: 'instanced field' },
        ].map((row) => (
          <div className="hx__hud-row" key={row.label} data-hx="hud-row">
            <span>{row.label}</span>
            <span>{row.value}</span>
          </div>
        ))}
        <div className="hx__hud-bars" data-hx="hud-row">
          {[0.85, 0.62, 0.94, 0.48, 0.73, 0.55, 0.9].map((level, index) => (
            <span key={index} style={{ height: `${level * 100}%`, background: index % 3 === 0 ? secondaryColor : primaryColor }} />
          ))}
        </div>
      </aside>

      {/* ── scroll cue ─────────────────────────────────────────────────── */}
      <div className="hx__scroll" data-hx="meta" aria-hidden="true">
        <ArrowDown className="h-3.5 w-3.5" style={{ color: primaryColor }} />
        <span>Scroll</span>
      </div>

      {/* ── ticker ─────────────────────────────────────────────────────── */}
      <div className="hx__ticker" data-hx="meta" aria-hidden="true">
        <div className="hx__ticker-track">
          {[0, 1].map((dupe) => (
            <span className="hx__ticker-set" key={dupe}>
              {hero.marqueeItems.map((item, index) => (
                <span className="hx__ticker-item" key={`${dupe}-${item}-${index}`}>
                  {item}
                  <i style={{ background: index % 2 === 0 ? primaryColor : secondaryColor }} />
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* ── opening curtain ────────────────────────────────────────────── */}
      {!reducedMotion && (
        <div className="hx__curtain" data-hx="curtain" aria-hidden="true">
          <div className="hx__blinds">
            {[0, 1, 2].map((index) => (
              <span key={index} className="hx__blind" data-hx="blind" />
            ))}
          </div>
          <div className="hx__counter">
            <span ref={counterRef} className="hx__counter-num">
              000
            </span>
            <span className="hx__counter-meta">
              <span className="hx__counter-line" />
              Calibrating scan
            </span>
          </div>
          <span className="hx__flare" data-hx="flare" />
          <div className="hx__curtain-label" data-hx="curtain-label">
            Harsh Prasad — Portfolio 2026
          </div>
        </div>
      )}
    </section>
  );
}
