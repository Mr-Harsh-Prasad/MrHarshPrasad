'use client';

import { useEffect, useRef } from 'react';

/**
 * CustomCursor — magnetically lagging, morphing, glowing cursor.
 *
 * Three layers move at different lerp speeds (halo → ring → dot) so the
 * pointer feels weighted. State is written straight to the DOM (data-state)
 * instead of React state, so hovering never re-renders the tree.
 *
 * Morph targets:
 *   - any link / button / [data-cursor="hover"]  → solid disc + label
 *   - [data-cursor="lens"] (the hero)            → neon aperture ring
 *   - inputs                                     → small precision dot
 *
 * Disabled entirely on touch devices and when reduced motion is requested.
 */
export default function CustomCursor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const ring = ringRef.current;
    const dot = dotRef.current;
    const halo = haloRef.current;
    const label = labelRef.current;
    if (!root || !ring || !dot || !halo || !label) return;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!finePointer.matches) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    root.style.opacity = '0';
    root.style.transition = 'opacity 0.35s ease';

    const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ringPos = { ...pointer };
    const dotPos = { ...pointer };
    const haloPos = { ...pointer };

    let ringScale = 1;
    let targetScale = 1;
    let visible = false;
    let frame = 0;

    const setState = (state: 'default' | 'hover' | 'lens' | 'text' | 'hidden') => {
      if (root.dataset.state !== state) root.dataset.state = state;
      targetScale = state === 'hover' ? 1 : state === 'lens' ? 1.05 : 1;
      if (state !== 'hover') {
        label.textContent = '';
      }
    };

    const resolveTarget = (el: HTMLElement | null) => {
      if (!el) return setState('default');

      if (el.closest('input, textarea, select, [contenteditable="true"]')) {
        label.textContent = 'TYPE';
        setState('text');
        root.dataset.state = 'hover';
        return;
      }

      const interactive = el.closest<HTMLElement>(
        'a, button, [role="button"], [data-cursor="hover"], .spotlight-card, .project-card'
      );

      if (interactive) {
        const custom = interactive.dataset.cursorLabel;
        label.textContent = custom || '';
        setState('hover');
        if (interactive.dataset.cursor) root.dataset.state = interactive.dataset.cursor;
        return;
      }

      const lensZone = el.closest('[data-cursor="lens"]');
      if (lensZone) {
        setState('lens');
        return;
      }

      setState('default');
    };

    const onMove = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;

      if (!visible) {
        visible = true;
        root.style.opacity = '1';
        root.dataset.state = 'default';
        ringPos.x = dotPos.x = haloPos.x = pointer.x;
        ringPos.y = dotPos.y = haloPos.y = pointer.y;
      }
    };

    const onOver = (event: PointerEvent) => {
      resolveTarget(event.target as HTMLElement | null);
    };

    const onLeave = () => {
      visible = false;
      root.style.opacity = '0';
      root.dataset.state = 'hidden';
    };

    const onEnter = () => {
      visible = true;
      root.style.opacity = '1';
      resolveTarget(document.elementFromPoint(pointer.x, pointer.y) as HTMLElement | null);
    };

    const onDown = () => {
      targetScale = 0.82;
    };

    const onUp = () => {
      resolveTarget(document.elementFromPoint(pointer.x, pointer.y) as HTMLElement | null);
      targetScale = 1;
    };

    const tick = () => {
      const ringLerp = reduceMotion ? 1 : 0.19;
      const dotLerp = reduceMotion ? 1 : 0.55;
      const haloLerp = reduceMotion ? 1 : 0.075;

      ringPos.x += (pointer.x - ringPos.x) * ringLerp;
      ringPos.y += (pointer.y - ringPos.y) * ringLerp;
      dotPos.x += (pointer.x - dotPos.x) * dotLerp;
      dotPos.y += (pointer.y - dotPos.y) * dotLerp;
      haloPos.x += (pointer.x - haloPos.x) * haloLerp;
      haloPos.y += (pointer.y - haloPos.y) * haloLerp;

      ringScale += (targetScale - ringScale) * 0.18;

      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) scale(${ringScale.toFixed(3)})`;
      dot.style.transform = `translate3d(${dotPos.x}px, ${dotPos.y}px, 0)`;
      halo.style.transform = `translate3d(${haloPos.x}px, ${haloPos.y}px, 0)`;
      label.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%)`;

      frame = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    document.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
    };
  }, []);

  return (
    <div ref={rootRef} className="magnetic-cursor-root" data-state="default" aria-hidden="true">
      <div ref={haloRef} className="magnetic-cursor-halo" />
      <div ref={ringRef} className="magnetic-cursor-ring" />
      <div ref={dotRef} className="magnetic-cursor-dot" />
      <span ref={labelRef} className="magnetic-cursor-label" />
    </div>
  );
}
