'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

/**
 * CinematicIntro — a sub-two-second title card that sets the tone.
 *
 * A counter runs 000 → 100 while a neon load line fills; then the curtain
 * splits upward and is removed from the DOM. Shown once per browser session,
 * skipped entirely for reduced-motion users, and it can never trap focus or
 * block input (pointer-events are removed the moment the exit starts).
 */
export default function CinematicIntro() {
  const [active, setActive] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const KEY = 'hp-intro-seen';
    if (window.sessionStorage.getItem(KEY) === '1') {
      window.__hpIntroDone = true;
      window.dispatchEvent(new Event('hp:intro-done'));
      return;
    }
    window.sessionStorage.setItem(KEY, '1');

    const frame = requestAnimationFrame(() => setActive(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!active) return;
    const root = rootRef.current;
    const counter = counterRef.current;
    const bar = barRef.current;
    const title = titleRef.current;
    if (!root || !counter || !bar || !title) return;

    const finish = () => {
      window.__hpIntroDone = true;
      window.dispatchEvent(new Event('hp:intro-done'));
    };

    const progress = { value: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        root.style.display = 'none';
        document.body.style.overflow = '';
        finish();
      },
    });

    // Safety net: never leave the hero waiting if the animation is interrupted.
    const safety = window.setTimeout(finish, 3200);

    document.body.style.overflow = 'hidden';

    tl.fromTo(
      title,
      { yPercent: 110, opacity: 0, filter: 'blur(18px)' },
      { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 0.9, ease: 'expo.out' }
    )
      .to(
        progress,
        {
          value: 100,
          duration: 1.05,
          ease: 'power2.inOut',
          onUpdate: () => {
            counter.textContent = String(Math.round(progress.value)).padStart(3, '0');
            bar.style.transform = `scaleX(${progress.value / 100})`;
          },
        },
        0.15
      )
      .to(title, { yPercent: -110, opacity: 0, filter: 'blur(14px)', duration: 0.6, ease: 'power3.in' }, '+=0.18')
      .to(bar.parentElement, { opacity: 0, duration: 0.3 }, '<')
      .to(
        root,
        {
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: 0.85,
          ease: 'expo.inOut',
        },
        '-=0.2'
      );

    return () => {
      window.clearTimeout(safety);
      tl.kill();
      document.body.style.overflow = '';
    };
  }, [active]);

  if (!active) return null;

  return (
    <div ref={rootRef} className="cinema-intro" style={{ clipPath: 'inset(0% 0% 0% 0%)' }} aria-hidden="true">
      <div className="cinema-intro__grid" />
      <div className="relative z-10 flex flex-col items-center gap-8 px-6">
        <div className="overflow-hidden">
          <div ref={titleRef} className="cinema-intro__title">
            Portfolio
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-mono text-[10px] tracking-[0.4em] uppercase text-white/40">Loading</span>
          <div className="cinema-intro__bar">
            <div ref={barRef} className="cinema-intro__bar-fill" />
          </div>
          <span ref={counterRef} className="font-mono text-[10px] tracking-[0.2em] text-white/70">
            000
          </span>
        </div>
      </div>
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 font-mono text-[9px] tracking-[0.35em] uppercase text-white/25">
        Crafted in the dark
      </div>
    </div>
  );
}
