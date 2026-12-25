"use client";

import { useEffect, useRef } from "react";

const DEFAULT_LABELS: Record<string, string> = {
  view: "View",
  draw: "Draw",
  drag: "Drag",
  play: "Play",
  copy: "Copy",
};

/**
 * Designer cursor: a dot + trailing ring that morphs and labels itself
 * via `data-cursor` / `data-cursor-label` attributes. Desktop fine-pointer only.
 */
export default function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    const ring = ringRef.current;
    const dot = dotRef.current;
    const label = labelRef.current;
    if (!ring || !dot || !label) return;

    const root = document.documentElement;
    root.classList.add("has-cursor");

    let px = window.innerWidth / 2;
    let py = window.innerHeight / 2;
    let dx = px;
    let dy = py;
    let rx = px;
    let ry = py;
    let pressed = false;
    let visible = false;
    let rafId = 0;

    const evaluate = (target: EventTarget | null) => {
      const el = target instanceof Element ? target : null;
      const hit = el?.closest("[data-cursor]") as HTMLElement | null;
      let state = "";
      let text = "";

      if (hit) {
        const kind = hit.dataset.cursor ?? "";
        text = hit.dataset.cursorLabel ?? DEFAULT_LABELS[kind] ?? "";
        if (kind === "view" || kind === "draw" || kind === "drag" || kind === "play") {
          state = kind;
          text = text || DEFAULT_LABELS[kind];
        } else if (kind === "label") {
          state = "label";
        } else if (kind === "link") {
          state = "link";
          text = "";
        } else if (text) {
          state = "label";
        }
      } else if (el?.closest('a, button, [role="button"], input, textarea, select, summary')) {
        state = "link";
      }

      if (ring.dataset.state !== state) ring.dataset.state = state;
      if (label.textContent !== text) label.textContent = text;
    };

    const show = () => {
      if (visible) return;
      visible = true;
      ring.classList.remove("is-hidden");
      dot.classList.remove("is-hidden");
    };
    const hide = () => {
      visible = false;
      ring.classList.add("is-hidden");
      dot.classList.add("is-hidden");
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      px = e.clientX;
      py = e.clientY;
      if (!visible) {
        rx = px;
        ry = py;
        dx = px;
        dy = py;
        show();
      }
      evaluate(e.target);
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pressed = true;
      evaluate(e.target);
    };
    const onUp = () => {
      pressed = false;
    };

    const tick = () => {
      dx += (px - dx) * 0.55;
      dy += (py - dy) * 0.55;
      rx += (px - rx) * 0.16;
      ry += (py - ry) * 0.16;
      const s = pressed ? 0.82 : 1;
      dot.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) scale(${s})`;
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      root.classList.remove("has-cursor");
    };
  }, []);

  return (
    <div className="cursor-root" aria-hidden="true">
      <div ref={ringRef} className="cursor-ring is-hidden" data-state="">
        <span ref={labelRef} className="cursor-label" />
      </div>
      <div ref={dotRef} className="cursor-dot is-hidden" />
    </div>
  );
}
