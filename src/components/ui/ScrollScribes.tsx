"use client";

import { useEffect, useRef } from "react";

const MAX_PENS = 5;
const MAX_ERASERS = 4;

interface TargetItem {
  el: HTMLElement;
  progress: number; // 0 = hidden (unwritten), 1 = fully written
}

/** Tiny urushi-lacquer & gold fountain pen SVG pointing down-left at its nib tip (0,0). */
const PEN_SVG = `
<svg viewBox="0 0 64 22" width="64" height="22" aria-hidden="true" style="display:block;overflow:visible">
  <defs>
    <linearGradient id="spGold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fff0c8"/>
      <stop offset="50%" stop-color="#d8b068"/>
      <stop offset="100%" stop-color="#8c6429"/>
    </linearGradient>
    <linearGradient id="spBody" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#3c3446"/>
      <stop offset="50%" stop-color="#121018"/>
      <stop offset="100%" stop-color="#060509"/>
    </linearGradient>
  </defs>
  <!-- nib -->
  <path d="M 0 11 L 14 7.5 L 14 14.5 Z" fill="url(#spGold)" stroke="#5c4119" stroke-width="0.6"/>
  <line x1="1" y1="11" x2="10.5" y2="11" stroke="#3c2a10" stroke-width="0.7"/>
  <!-- collar -->
  <rect x="14" y="6.8" width="4" height="8.4" rx="1" fill="url(#spGold)"/>
  <!-- body -->
  <rect x="18" y="6.2" width="42" height="9.6" rx="4.8" fill="url(#spBody)"/>
  <rect x="22" y="8" width="32" height="1.5" rx="0.8" fill="rgba(255,255,255,0.22)"/>
  <!-- tiny sakura inlay dot -->
  <circle cx="38" cy="11" r="1.7" fill="#ffb3c6" opacity="0.9"/>
  <!-- finial -->
  <circle cx="59.5" cy="11" r="2.2" fill="url(#spGold)"/>
</svg>
`;

/** Tiny classic two-tone vermilion & cream eraser SVG with nib contact edge at (0,0). */
const ERASER_SVG = `
<svg viewBox="0 0 46 24" width="46" height="24" aria-hidden="true" style="display:block;overflow:visible">
  <defs>
    <linearGradient id="erRubber" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#faf6ee"/>
      <stop offset="100%" stop-color="#dfd3be"/>
    </linearGradient>
    <linearGradient id="erSleeve" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#e85842"/>
      <stop offset="100%" stop-color="#a82d1d"/>
    </linearGradient>
  </defs>
  <!-- rubber tip -->
  <rect x="0" y="3" width="18" height="18" rx="3.5" fill="url(#erRubber)" stroke="rgba(11,10,14,0.28)" stroke-width="0.8"/>
  <!-- vermilion sleeve -->
  <rect x="14" y="2" width="30" height="20" rx="3" fill="url(#erSleeve)" stroke="rgba(255,255,255,0.18)" stroke-width="0.7"/>
  <rect x="18" y="4.5" width="22" height="1.6" rx="0.8" fill="rgba(255,255,255,0.28)"/>
  <!-- subtle gold stripe -->
  <line x1="20" y1="2.5" x2="20" y2="21.5" stroke="#e2c08f" stroke-width="1.4" opacity="0.85"/>
</svg>
`;

/**
 * Scroll-linked live pens & erasers:
 * - Scrolling DOWN brings up 4–5 small fountain pens that write upcoming text live.
 * - Pausing scroll smoothly fades and lifts the pens away.
 * - Scrolling UP brings up small erasers that erase text retreating below the viewport.
 */
export default function ScrollScribes() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    // Create reusable DOM nodes (zero React re-renders during scroll)
    const penNodes: HTMLDivElement[] = [];
    for (let i = 0; i < MAX_PENS; i++) {
      const node = document.createElement("div");
      node.className = "scribe-tool scribe-pen";
      node.innerHTML = PEN_SVG;
      node.style.opacity = "0";
      layer.appendChild(node);
      penNodes.push(node);
    }

    const eraserNodes: HTMLDivElement[] = [];
    for (let i = 0; i < MAX_ERASERS; i++) {
      const node = document.createElement("div");
      node.className = "scribe-tool scribe-eraser";
      node.innerHTML = ERASER_SVG;
      node.style.opacity = "0";
      layer.appendChild(node);
      eraserNodes.push(node);
    }

    // Collect readable text targets across sections (excluding hero & interactive controls)
    let items: TargetItem[] = [];
    const collect = () => {
      const main = document.querySelector("main");
      if (!main) return;
      const seen = new Set<HTMLElement>();
      const next: TargetItem[] = [];
      const selector = "section:not(#hero) h2, section:not(#hero) h3, section:not(#hero) h4, section:not(#hero) p, section:not(#hero) blockquote";
      main.querySelectorAll<HTMLElement>(selector).forEach((el) => {
        if (seen.has(el)) return;
        // Skip nested text inside elements we already track
        let parent = el.parentElement;
        while (parent && parent !== main) {
          if (seen.has(parent)) return;
          parent = parent.parentElement;
        }
        const text = el.textContent?.trim() ?? "";
        if (text.length < 3) return;
        seen.add(el);
        el.classList.add("scribe-target");
        next.push({ el, progress: 1 });
      });
      items = next;
    };

    collect();
    const reCollectTimer = window.setTimeout(collect, 500);

    let lastY = window.scrollY;
    let direction: 1 | -1 | 0 = 0; // 1 = down (writing), -1 = up (erasing)
    let scrolling = false;
    let idleTimer = 0;
    let rafId = 0;

    const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

    const hideAll = () => {
      for (const n of penNodes) {
        n.style.opacity = "0";
      }
      for (const n of eraserNodes) {
        n.style.opacity = "0";
      }
    };

    const update = (now: number) => {
      const vh = window.innerHeight || 800;
      const vw = window.innerWidth || 1200;
      // Writing band: elements start writing as they enter near 96% vh and finish at 60% vh
      const startY = vh * 0.96;
      const endY = vh * 0.58;

      const activePens: Array<{ x: number; y: number; progress: number; w: number }> = [];
      const activeErasers: Array<{ x: number; y: number; progress: number; w: number }> = [];

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const rect = item.el.getBoundingClientRect();

        // Determine reveal progress strictly from viewport position
        let targetProgress = 1;
        if (rect.top >= startY) {
          targetProgress = 0;
        } else if (rect.top > endY) {
          targetProgress = clamp01((startY - rect.top) / (startY - endY));
        }

        item.progress = targetProgress;

        // Smooth GPU clip-path reveal (left-to-right writing, right-to-left erasing)
        if (targetProgress >= 0.995) {
          item.el.style.clipPath = "";
          item.el.style.removeProperty("-webkit-clip-path");
        } else if (targetProgress <= 0.005) {
          item.el.style.clipPath = "inset(0 100% 0 0)";
          item.el.style.setProperty("-webkit-clip-path", "inset(0 100% 0 0)");
        } else {
          const rightCut = ((1 - targetProgress) * 100).toFixed(2);
          const val = `inset(0 ${rightCut}% 0 0)`;
          item.el.style.clipPath = val;
          item.el.style.setProperty("-webkit-clip-path", val);
        }

        // Track elements actively inside the write/erase zone
        if (scrolling && targetProgress > 0.02 && targetProgress < 0.985 && rect.width > 24 && rect.height > 8) {
          const edgeX = Math.max(8, Math.min(vw - 24, rect.left + rect.width * targetProgress));
          const midY = rect.top + Math.min(rect.height * 0.58, 34);
          if (direction === 1) {
            activePens.push({ x: edgeX, y: midY, progress: targetProgress, w: rect.width });
          } else if (direction === -1) {
            activeErasers.push({ x: edgeX, y: midY, progress: targetProgress, w: rect.width });
          }
        }
      }

      // Position up to MAX_PENS fountain pens at active writing tips
      for (let i = 0; i < penNodes.length; i++) {
        const node = penNodes[i];
        const tip = activePens[i];
        if (tip && scrolling && direction === 1) {
          const bob = Math.sin(now * 0.024 + i * 2.1) * 3.5;
          const tilt = -36 + Math.cos(now * 0.018 + i * 1.4) * 5;
          node.style.opacity = "1";
          node.style.transform = `translate3d(${tip.x.toFixed(1)}px, ${(tip.y + bob).toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg) translate(0px, -11px)`;
        } else {
          node.style.opacity = "0";
        }
      }

      // Position up to MAX_ERASERS rubber erasers at active erasing edges
      for (let i = 0; i < eraserNodes.length; i++) {
        const node = eraserNodes[i];
        const tip = activeErasers[i];
        if (tip && scrolling && direction === -1) {
          const scrub = Math.sin(now * 0.032 + i * 1.9) * 4;
          const tilt = -18 + Math.cos(now * 0.022 + i) * 7;
          node.style.opacity = "1";
          node.style.transform = `translate3d(${(tip.x + scrub).toFixed(1)}px, ${tip.y.toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg) translate(-6px, -12px)`;
        } else {
          node.style.opacity = "0";
        }
      }
    };

    const scheduleTick = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame((now) => {
        update(now);
        if (scrolling) scheduleTick();
      });
    };

    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastY;
      if (Math.abs(dy) > 0.5) {
        direction = dy > 0 ? 1 : -1;
        scrolling = true;
        lastY = y;
      }

      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        scrolling = false;
        hideAll();
      }, 280);

      scheduleTick();
    };

    const onResize = () => {
      collect();
      update(performance.now());
    };

    // Initial pass so above-the-fold text is visible immediately
    update(performance.now());

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      window.clearTimeout(reCollectTimer);
      window.clearTimeout(idleTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      items.forEach((item) => {
        item.el.classList.remove("scribe-target");
        item.el.style.clipPath = "";
        item.el.style.removeProperty("-webkit-clip-path");
      });
      penNodes.forEach((n) => n.remove());
      eraserNodes.forEach((n) => n.remove());
    };
  }, []);

  return <div ref={layerRef} className="scribe-layer" aria-hidden="true" />;
}
