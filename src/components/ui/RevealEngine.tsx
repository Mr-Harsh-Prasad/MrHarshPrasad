'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * RevealEngine — one global GSAP ScrollTrigger pass over every element that
 * opts in with `data-reveal="<variant>"`.
 *
 * Variants
 *   up | left | right | scale | blur | rotate | clip | depth
 *
 * Elements marked `data-reveal-child` inside a revealed parent are staggered.
 * The engine re-scans the DOM whenever client-fetched content appears, but it
 * never reverts animations it has already created.
 */
export default function RevealEngine() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const tweens: gsap.core.Tween[] = [];
    const seen = new WeakSet<HTMLElement>();
    let scanTimer = 0;

    const variants: Record<string, gsap.TweenVars> = {
      up: { opacity: 0, y: 56 },
      left: { opacity: 0, x: -64 },
      right: { opacity: 0, x: 64 },
      scale: { opacity: 0, scale: 0.9 },
      blur: { opacity: 0, y: 28, filter: 'blur(16px)' },
      rotate: { opacity: 0, y: 48, rotateX: -16, transformPerspective: 1000 },
      clip: { opacity: 0, y: 32, clipPath: 'inset(0% 0% 100% 0%)' },
      depth: { y: 84, scale: 0.955, filter: 'blur(10px)', transformPerspective: 1200, rotateX: 6 },
    };

    const scan = () => {
      const targets = gsap.utils.toArray<HTMLElement>('[data-reveal]');

      targets.forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);

        const variant = variants[el.dataset.reveal || 'up'] || variants.up;
        const children = el.querySelectorAll<HTMLElement>('[data-reveal-child]');
        const isDepth = el.dataset.reveal === 'depth';

        if (children.length > 0 && !isDepth) {
          tweens.push(
            gsap.from(children, {
              ...variant,
              duration: 0.95,
              ease: 'power4.out',
              stagger: 0.085,
              delay: Number(el.dataset.revealDelay || 0),
              scrollTrigger: {
                trigger: el,
                start: 'top 86%',
                toggleActions: 'play none none reverse',
              },
            })
          );
        } else {
          tweens.push(
            gsap.from(el, {
              ...variant,
              duration: isDepth ? 1.1 : 1,
              ease: 'power4.out',
              delay: Number(el.dataset.revealDelay || 0),
              scrollTrigger: {
                trigger: el,
                start: 'top 88%',
                toggleActions: 'play none none reverse',
              },
            })
          );
        }
      });

      ScrollTrigger.refresh();
    };

    const scheduleScan = () => {
      window.clearTimeout(scanTimer);
      scanTimer = window.setTimeout(scan, 200);
    };

    const initial = window.setTimeout(scan, 120);
    const observer = new MutationObserver(scheduleScan);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.clearTimeout(initial);
      window.clearTimeout(scanTimer);
      observer.disconnect();
      tweens.forEach((tween) => {
        tween.scrollTrigger?.kill();
        tween.kill();
      });
    };
  }, []);

  return null;
}
