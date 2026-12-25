"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { setLenis, prefersReducedMotion } from "@/lib/scroll";
import { INTRO_EVENT, INTRO_KEY } from "@/hooks/useIntroGate";

/**
 * Lenis smooth scrolling + anchor delegation.
 * Stops while the intro is playing and hands control back when it finishes.
 */
export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const reduced = prefersReducedMotion();

    let seen = false;
    try {
      seen = sessionStorage.getItem(INTRO_KEY) === "1";
    } catch {
      seen = false;
    }
    const introPending =
      !seen && !reduced && document.documentElement.dataset.introDone !== "1";

    if (introPending) window.scrollTo(0, 0);
    if (reduced) return;

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
      syncTouch: false,
    });
    setLenis(lenis);

    if (introPending) lenis.stop();

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const onIntroDone = () => {
      lenis.start();
      lenis.resize();
    };
    window.addEventListener(INTRO_EVENT, onIntroDone);

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const target = event.target as Element | null;
      const anchor = target?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;
      const el = document.getElementById(href.slice(1));
      if (!el) return;
      event.preventDefault();
      lenis.scrollTo(el, {
        duration: 1.5,
        easing: (t) => 1 - Math.pow(1 - t, 4),
      });
      history.replaceState(null, "", href);
    };
    document.addEventListener("click", onClick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener(INTRO_EVENT, onIntroDone);
      document.removeEventListener("click", onClick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  return <>{children}</>;
}
