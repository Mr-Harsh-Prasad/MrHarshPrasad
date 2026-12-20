'use client';

import { useEffect, useRef } from 'react';

/**
 * ScrollProgress — hairline neon rail at the very top of the viewport.
 * Reads scroll position inside a rAF loop and writes a single transform,
 * so the React tree never re-renders while scrolling.
 */
export default function ScrollProgress() {
  const fillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fill = fillRef.current;
    if (!fill) return;

    let frame = 0;
    let current = 0;
    let target = 0;

    const read = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      target = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    };

    const tick = () => {
      current += (target - current) * 0.18;
      fill.style.transform = `scaleX(${current.toFixed(4)})`;
      frame = requestAnimationFrame(tick);
    };

    read();
    current = target;
    fill.style.transform = `scaleX(${current.toFixed(4)})`;

    window.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', read);
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', read);
      window.removeEventListener('resize', read);
    };
  }, []);

  return (
    <div className="scroll-rail" aria-hidden="true">
      <div ref={fillRef} className="scroll-rail__fill" />
    </div>
  );
}
