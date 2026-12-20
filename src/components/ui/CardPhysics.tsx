'use client';

/**
 * CardPhysics — one engine for every card on the site.
 *
 * Scroll entrances are driven by GSAP through CSS custom properties, which
 * means the scroll choreography and the pointer tilt can never fight over the
 * `transform` property: both write to the same variables.
 *
 *   entrance  → --tx / --ty / --rx / --ry / --s / --op / --blur  (GSAP)
 *   hover     → --rx / --ry / --tz / --mx / --my / --px / --py   (one rAF loop)
 *
 * Cards opt in with `data-card="<variant>"` and (for pointer physics) the
 * `card-live` class. New content fetched after mount is picked up by a
 * MutationObserver, and every element animates exactly once.
 */

import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

type Variant = 'tilt' | 'wipe' | 'flip' | 'lift' | 'project' | 'panel';

interface Entrance {
  from: gsap.TweenVars;
  to: gsap.TweenVars;
}

const ENTRANCES: Record<Variant, Entrance> = {
  tilt: {
    from: { '--op': 0, '--ry': '-18deg', '--rx': '10deg', '--ty': '84px', '--s': 0.93, filter: 'blur(12px)' },
    to: { '--op': 1, '--ry': '0deg', '--rx': '0deg', '--ty': '0px', '--s': 1, filter: 'blur(0px)' },
  },
  wipe: {
    from: { '--op': 0, '--ry': '12deg', '--rx': '4deg', '--ty': '30px', '--s': 0.97, filter: 'blur(8px)' },
    to: { '--op': 1, '--ry': '0deg', '--rx': '0deg', '--ty': '0px', '--s': 1, filter: 'blur(0px)' },
  },
  flip: {
    from: { '--op': 0, '--rx': '34deg', '--ry': '0deg', '--ty': '64px', '--s': 0.96, filter: 'blur(10px)' },
    to: { '--op': 1, '--rx': '0deg', '--ry': '0deg', '--ty': '0px', '--s': 1, filter: 'blur(0px)' },
  },
  lift: {
    from: { '--op': 0, '--ry': '0deg', '--rx': '0deg', '--ty': '96px', '--s': 0.9, filter: 'blur(16px)' },
    to: { '--op': 1, '--ry': '0deg', '--rx': '0deg', '--ty': '0px', '--s': 1, filter: 'blur(0px)' },
  },
  project: {
    from: { '--op': 0, '--ty': '90px', '--s': 0.94, filter: 'blur(14px)' },
    to: { '--op': 1, '--ty': '0px', '--s': 1, filter: 'blur(0px)' },
  },
  panel: {
    from: { '--op': 0, '--ty': '56px', '--s': 0.97, filter: 'blur(12px)' },
    to: { '--op': 1, '--ty': '0px', '--s': 1, filter: 'blur(0px)' },
  },
};

/* ── pointer physics ───────────────────────────────────────────────── */

interface CardState {
  el: HTMLElement;
  rx: number;
  ry: number;
  tz: number;
  px: number;
  py: number;
  mx: number;
  my: number;
  targetRx: number;
  targetRy: number;
  targetTz: number;
  targetPx: number;
  targetPy: number;
  targetMx: number;
  targetMy: number;
  hovering: boolean;
}

const states = new Map<HTMLElement, CardState>();
let rafId = 0;

const MAX_TILT = 9;

function applyState(state: CardState) {
  const { el } = state;
  el.style.setProperty('--rx', `${state.rx.toFixed(2)}deg`);
  el.style.setProperty('--ry', `${state.ry.toFixed(2)}deg`);
  el.style.setProperty('--tz', `${state.tz.toFixed(2)}px`);
  el.style.setProperty('--px', state.px.toFixed(3));
  el.style.setProperty('--py', state.py.toFixed(3));
  el.style.setProperty('--mx', `${state.mx.toFixed(1)}%`);
  el.style.setProperty('--my', `${state.my.toFixed(1)}%`);
}

function tick() {
  rafId = 0;
  let again = false;

  states.forEach((state) => {
    const busy =
      state.hovering ||
      Math.abs(state.targetRx - state.rx) > 0.02 ||
      Math.abs(state.targetRy - state.ry) > 0.02 ||
      Math.abs(state.targetTz - state.tz) > 0.05 ||
      Math.abs(state.targetPx - state.px) > 0.002 ||
      Math.abs(state.targetPy - state.py) > 0.002 ||
      Math.abs(state.targetMx - state.mx) > 0.15 ||
      Math.abs(state.targetMy - state.my) > 0.15;

    /* Idle cards are skipped entirely — no style writes, no layout work. */
    if (!busy) return;

    const ease = 0.14;
    state.rx += (state.targetRx - state.rx) * ease;
    state.ry += (state.targetRy - state.ry) * ease;
    state.tz += (state.targetTz - state.tz) * ease;
    state.px += (state.targetPx - state.px) * ease;
    state.py += (state.targetPy - state.py) * ease;
    state.mx += (state.targetMx - state.mx) * ease;
    state.my += (state.targetMy - state.my) * ease;

    applyState(state);
    again = true;
  });

  if (again) rafId = requestAnimationFrame(tick);
}

function kick() {
  if (!rafId) rafId = requestAnimationFrame(tick);
}

function bindPointer(el: HTMLElement) {
  if (states.has(el)) return;

  const state: CardState = {
    el,
    rx: 0,
    ry: 0,
    tz: 0,
    px: 0,
    py: 0,
    mx: 50,
    my: 50,
    targetRx: 0,
    targetRy: 0,
    targetTz: 0,
    targetPx: 0,
    targetPy: 0,
    targetMx: 50,
    targetMy: 50,
    hovering: false,
  };
  states.set(el, state);

  const onMove = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    if (el.dataset.cardReady !== 'true') return;

    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nx = (event.clientX - rect.left) / rect.width;
    const ny = (event.clientY - rect.top) / rect.height;

    state.targetRy = (nx - 0.5) * 2 * MAX_TILT;
    state.targetRx = (0.5 - ny) * 2 * MAX_TILT;
    state.targetPx = nx * 2 - 1;
    state.targetPy = ny * 2 - 1;
    state.targetMx = nx * 100;
    state.targetMy = ny * 100;
    state.targetTz = 26;

    if (!state.hovering) {
      state.hovering = true;
      el.dataset.cardHover = 'true';
    }
    kick();
  };

  const onLeave = () => {
    state.hovering = false;
    delete el.dataset.cardHover;
    state.targetRx = 0;
    state.targetRy = 0;
    state.targetTz = 0;
    state.targetPx = 0;
    state.targetPy = 0;
    state.targetMx = 50;
    state.targetMy = 50;
    el.style.setProperty('--press', '0');
    kick();
  };

  const onDown = () => {
    el.style.setProperty('--press', '1');
  };

  const onUp = () => {
    el.style.setProperty('--press', '0');
  };

  el.addEventListener('pointermove', onMove, { passive: true });
  el.addEventListener('pointerleave', onLeave, { passive: true });
  el.addEventListener('pointerdown', onDown, { passive: true });
  el.addEventListener('pointerup', onUp, { passive: true });
  el.addEventListener('pointercancel', onUp, { passive: true });
}

/* ── entrance choreography ─────────────────────────────────────────── */

function playEntrance(el: HTMLElement, variant: Variant, index: number, simple: boolean) {
  const config = ENTRANCES[variant] ?? ENTRANCES.tilt;
  const delay = (index % 4) * 0.07;

  if (simple) {
    gsap.fromTo(
      el,
      { '--op': 0, '--ty': '26px', '--s': 0.985, filter: 'blur(0px)' },
      {
        '--op': 1,
        '--ty': '0px',
        '--s': 1,
        duration: 0.7,
        delay,
        ease: 'power2.out',
        overwrite: 'auto',
      }
    );
    return;
  }

  gsap.fromTo(el, config.from, {
    ...config.to,
    duration: 1.15,
    delay,
    ease: 'power3.out',
    overwrite: 'auto',
  });
}

export default function CardPhysics() {
  useEffect(() => {
    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const touchQuery = window.matchMedia('(hover: none), (pointer: coarse)');
    let reduced = reduceQuery.matches;
    const isTouch = touchQuery.matches;

    const seen = new WeakSet<Element>();
    const triggers: ScrollTrigger[] = [];
    let scanTimer = 0;
    let observer: MutationObserver | null = null;

    const scan = () => {
      const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-card]'));
      let added = 0;

      cards.forEach((el, index) => {
        if (seen.has(el)) return;
        seen.add(el);
        added += 1;

        const variant = (el.dataset.card || 'tilt') as Variant;

        if (reduced) {
          el.dataset.cardReady = 'true';
          return;
        }

        if (!isTouch) bindPointer(el);

        const start = () => {
          playEntrance(el, variant, index, isTouch);
          window.setTimeout(() => {
            el.dataset.cardReady = 'true';
            /* hand transform control back to the live physics */
            gsap.set(el, { clearProps: 'filter' });
          }, 1150 + (index % 4) * 70);
        };

        /* Cards already on screen animate immediately — no dead invisible cards. */
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.94 && rect.bottom > 0) {
          start();
          return;
        }

        /* Off-screen cards get their hidden start state only now. */
        gsap.set(el, ENTRANCES[variant]?.from ?? ENTRANCES.tilt.from);

        triggers.push(
          ScrollTrigger.create({
            trigger: el,
            start: 'top 92%',
            once: true,
            onEnter: start,
          })
        );
      });

      if (added > 0) ScrollTrigger.refresh();
    };

    const scheduleScan = (delay: number) => {
      window.clearTimeout(scanTimer);
      scanTimer = window.setTimeout(scan, delay);
    };

    scan();

    observer = new MutationObserver(() => scheduleScan(220));
    observer.observe(document.body, { childList: true, subtree: true });

    const onReduceChange = () => {
      reduced = reduceQuery.matches;
      scheduleScan(120);
    };
    reduceQuery.addEventListener('change', onReduceChange);

    return () => {
      window.clearTimeout(scanTimer);
      observer?.disconnect();
      reduceQuery.removeEventListener('change', onReduceChange);
      triggers.forEach((trigger) => trigger.kill());
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      states.clear();
    };
  }, []);

  return null;
}
