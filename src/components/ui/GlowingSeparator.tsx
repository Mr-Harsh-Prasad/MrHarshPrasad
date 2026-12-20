'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * GlowingSeparator — a scroll-scrubbed light beam that acts as a chapter break
 * between sections. Scales from zero and brightens as it passes the viewport,
 * with a travelling spark and a nodal glow.
 */
export default function GlowingSeparator() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.beam-divider__line',
        { scaleX: 0, opacity: 0 },
        {
          scaleX: 1,
          opacity: 0.6,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 96%',
            end: 'bottom 35%',
            scrub: 0.7,
          },
        }
      );

      gsap.fromTo(
        '.beam-divider__node',
        { scale: 0.4, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 1.2,
          ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className="beam-divider" aria-hidden="true">
      <div className="beam-divider__line" />
      <span className="beam-divider__node" />
      <span className="beam-divider__spark" />
    </div>
  );
}
