'use client';

import { useEffect, ReactNode } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface SmoothScrollProps {
  children: ReactNode;
}

/**
 * SmoothScroll — Lenis inertial scrolling driven by GSAP's ticker and
 * hard-synced to ScrollTrigger, so scrub animations never desync or fail to
 * reverse. Renders nothing of its own (SSR untouched).
 *
 * Anchor links (#projects, #contact, …) are intercepted and routed through
 * Lenis so inertia is never broken by a native jump. Reduced-motion users get
 * native scrolling.
 */
export default function SmoothScroll({ children }: SmoothScrollProps) {
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const lenis = new Lenis({
      lerp: reduceMotion ? 1 : 0.085,
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: !reduceMotion,
      wheelMultiplier: 1,
      touchMultiplier: 1.8,
      autoRaf: false,
    });

    // ScrollTrigger updates on every Lenis frame…
    lenis.on('scroll', ScrollTrigger.update);

    // …and Lenis is advanced by the same ticker that drives GSAP.
    const tickerFn = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    (window as Window & { lenis?: Lenis }).lenis = lenis;

    const onAnchorClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      const destination = document.querySelector(hash);
      if (!destination) return;

      event.preventDefault();
      lenis.scrollTo(destination as HTMLElement, {
        offset: -80,
        duration: reduceMotion ? 0 : 1.35,
      });
    };

    document.addEventListener('click', onAnchorClick);

    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 260);
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);

    return () => {
      document.removeEventListener('click', onAnchorClick);
      window.removeEventListener('load', onLoad);
      window.clearTimeout(refreshTimer);
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
      delete (window as Window & { lenis?: Lenis }).lenis;
    };
  }, []);

  return <>{children}</>;
}
