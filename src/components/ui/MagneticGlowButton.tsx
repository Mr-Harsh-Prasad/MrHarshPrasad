'use client';

import Link from 'next/link';
import { useCallback, useRef, ReactNode } from 'react';

interface MagneticGlowButtonProps {
  children: ReactNode;
  /** Internal route, hash anchor, or absolute URL. */
  href?: string;
  onClick?: () => void;
  variant?: 'primary' | 'ghost';
  className?: string;
  /** Optional trailing icon (e.g. a lucide arrow). */
  icon?: ReactNode;
  /** Magnetic pull strength (px at the edge of the button). */
  strength?: number;
  /** Max 3D tilt in degrees. */
  tilt?: number;
  /** Text shown inside the morphing cursor on hover. */
  cursorLabel?: string;
  ariaLabel?: string;
  download?: boolean;
  type?: 'button' | 'submit';
  disabled?: boolean;
}

/**
 * MagneticGlowButton — tactile 3D CTA.
 *
 * Tracks the pointer to produce:
 *   · magnetic translate (the whole button leans toward the cursor)
 *   · perspective rotateX / rotateY (the surface tilts in Z space)
 *   · an inner label that floats on its own deeper plane
 *   · a rotating conic border beam + a specular sheen sweep
 *
 * All effects are pointer-fine only and CSS-variable driven, so zero React
 * re-renders happen during the interaction.
 */
export default function MagneticGlowButton({
  children,
  href,
  onClick,
  variant = 'primary',
  className = '',
  icon,
  strength = 16,
  tilt = 11,
  cursorLabel,
  ariaLabel,
  download = false,
  type = 'button',
  disabled = false,
}: MagneticGlowButtonProps) {
  const ref = useRef<HTMLElement | null>(null);

  const handleMove = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      const el = ref.current;
      if (!el || event.pointerType === 'touch') return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;

      el.style.setProperty('--mag-x', `${(nx * strength * 2).toFixed(2)}px`);
      el.style.setProperty('--mag-y', `${(ny * strength * 2).toFixed(2)}px`);
      el.style.setProperty('--btn-rot-y', `${(nx * tilt * 2).toFixed(2)}deg`);
      el.style.setProperty('--btn-rot-x', `${(-ny * tilt * 2).toFixed(2)}deg`);
    },
    [strength, tilt]
  );

  const handleLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--mag-x', '0px');
    el.style.setProperty('--mag-y', '0px');
    el.style.setProperty('--btn-rot-x', '0deg');
    el.style.setProperty('--btn-rot-y', '0deg');
  }, []);

  const classes = `mbtn ${variant === 'primary' ? 'mbtn--primary' : 'mbtn--ghost'} ${className}`;

  const inner = (
    <>
      <span className="mbtn__sheen" aria-hidden="true" />
      <span className="mbtn__label">
        <span>{children}</span>
      </span>
      {icon ? (
        <span className="mbtn__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
    </>
  );

  const sharedProps = {
    className: classes,
    onPointerMove: handleMove,
    onPointerLeave: handleLeave,
    'data-cursor': 'hover',
    'data-cursor-label': cursorLabel,
    'aria-label': ariaLabel,
  };

  if (href) {
    const isExternal = /^(https?:|mailto:|tel:)/.test(href);

    if (isExternal) {
      return (
        <a
          {...sharedProps}
          ref={ref as React.RefObject<HTMLAnchorElement>}
          href={href}
          download={download}
          target="_blank"
          rel="noopener noreferrer"
        >
          {inner}
        </a>
      );
    }

    const isHash = href.startsWith('#');

    if (isHash) {
      return (
        <a {...sharedProps} ref={ref as React.RefObject<HTMLAnchorElement>} href={href}>
          {inner}
        </a>
      );
    }

    return (
      <Link {...sharedProps} ref={ref as React.RefObject<HTMLAnchorElement>} href={href}>
        {inner}
      </Link>
    );
  }

  return (
    <button
      {...sharedProps}
      ref={ref as React.RefObject<HTMLButtonElement>}
      type={type}
      onClick={onClick}
      disabled={disabled}
    >
      {inner}
    </button>
  );
}
