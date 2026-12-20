'use client';

import { useCallback, useRef, ReactNode } from 'react';

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  /** Maximum tilt at the card edge, in degrees. */
  maxTilt?: number;
  /** Adds the glass reflection sweep layer. */
  glare?: boolean;
  /** Adds the neon rim-light layer. */
  ring?: boolean;
  /** Cursor label while hovering the card. */
  cursorLabel?: string;
  style?: React.CSSProperties;
  as?: 'div' | 'article' | 'li';
}

/**
 * SpotlightCard — the tactical hover-lens surface used across the site.
 *
 * Pointer position is written into CSS variables (`--mx/--my` for the
 * spotlight and `--rx/--ry/--lift` for the 3D transform). The heavy lifting
 * is done by `.spotlight-card` in globals.css, which means this component
 * never re-renders while the mouse moves.
 *
 * Touch and reduced-motion users get a completely static card.
 */
export default function SpotlightCard({
  children,
  className = '',
  maxTilt = 8,
  glare = true,
  ring = true,
  cursorLabel = 'View',
  style,
  as: Tag = 'div',
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const frameRef = useRef(0);
  const pending = useRef<{ x: number; y: number } | null>(null);

  const apply = useCallback(() => {
    const el = ref.current;
    const next = pending.current;
    if (!el || !next) return;
    frameRef.current = 0;

    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = (next.x - rect.left) / rect.width;
    const py = (next.y - rect.top) / rect.height;

    el.style.setProperty('--mx', `${(px * 100).toFixed(2)}%`);
    el.style.setProperty('--my', `${(py * 100).toFixed(2)}%`);
    el.style.setProperty('--ry', `${((px - 0.5) * 2 * maxTilt).toFixed(2)}deg`);
    el.style.setProperty('--rx', `${((0.5 - py) * 2 * maxTilt).toFixed(2)}deg`);
    el.style.setProperty('--px', (px * 2 - 1).toFixed(3));
    el.style.setProperty('--py', (py * 2 - 1).toFixed(3));
    el.style.setProperty('--tz', '18px');
  }, [maxTilt]);

  const handleMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.pointerType === 'touch') return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      pending.current = { x: event.clientX, y: event.clientY };
      if (ref.current) ref.current.dataset.cardHover = 'true';
      if (!frameRef.current) frameRef.current = requestAnimationFrame(apply);
    },
    [apply]
  );

  const handleDown = useCallback(() => {
    ref.current?.style.setProperty('--press', '1');
  }, []);

  const handleUp = useCallback(() => {
    ref.current?.style.setProperty('--press', '0');
  }, []);

  const handleLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    }
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--mx', '50%');
    el.style.setProperty('--my', '50%');
    el.style.setProperty('--px', '0');
    el.style.setProperty('--py', '0');
    el.style.setProperty('--tz', '0px');
    el.style.setProperty('--press', '0');
    delete el.dataset.cardHover;
  }, []);

  const Component = Tag as 'div';

  return (
    <Component
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onPointerDown={handleDown}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
      className={`spotlight-card ${className}`}
      data-cursor-label={cursorLabel}
      style={style}
    >
      <span className="spotlight-card__glow" aria-hidden="true" />
      {glare ? <span className="spotlight-card__glare" aria-hidden="true" /> : null}
      {ring ? <span className="spotlight-card__ring" aria-hidden="true" /> : null}
      <div className="spotlight-card__inner">{children}</div>
    </Component>
  );
}
