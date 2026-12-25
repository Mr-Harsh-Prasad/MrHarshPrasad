"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { navLinks, profile, socials } from "@/data/content";
import { getLenis, prefersReducedMotion, scrollToId, scrollToTop } from "@/lib/scroll";

export default function Navbar() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const rafRef = useRef(0);

  // Track which themed section sits under the navbar
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("[data-nav-theme]")
    );
    const update = () => {
      const probe = 72;
      let current: "dark" | "light" = "dark";
      for (const s of sections) {
        const r = s.getBoundingClientRect();
        if (r.top <= probe && r.bottom > probe) {
          current = (s.dataset.navTheme as "dark" | "light") || "dark";
          break;
        }
      }
      setTheme(current);
      setScrolled(window.scrollY > 32);
    };
    const onScroll = () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Lock scroll + close on Escape while mobile menu is open
  useEffect(() => {
    if (!open) return;
    const lenis = getLenis();
    if (lenis) lenis.stop();
    else document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 860) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      const l = getLenis();
      if (l) l.start();
      else document.body.style.overflow = "";
    };
  }, [open]);

  const closeAndGo = useCallback((id: string) => {
    setOpen(false);
    const lenis = getLenis();
    if (lenis) lenis.start();
    window.setTimeout(() => scrollToId(id), 60);
  }, []);

  const goTop = useCallback(() => {
    setOpen(false);
    const lenis = getLenis();
    if (lenis) lenis.start();
    window.setTimeout(() => scrollToTop(), 60);
  }, []);

  return (
    <>
      <header
        className={`nav ${scrolled ? "is-scrolled" : ""}`}
        data-theme={open ? "dark" : theme}
      >
        <div className="container-x nav-inner">
          <button
            type="button"
            className="nav-brand"
            onClick={goTop}
            aria-label="Harsh Prasad — back to top"
          >
            <span className="nav-brand-mark" aria-hidden="true">
              H
            </span>
            <span className="nav-brand-name">
              Harsh Prasad
              <small>Portfolio — Ink &amp; Bloom</small>
            </span>
          </button>

          <nav className="nav-links" aria-label="Primary">
            {navLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                className="nav-link"
                onClick={() => scrollToId(link.id)}
              >
                <sup>{link.index}</sup>
                {link.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <a className="nav-cta" href="#contact" onClick={(e) => {
              e.preventDefault();
              scrollToId("contact");
            }}>
              Let&apos;s talk
              <svg width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3.5 12.5L12.5 3.5M12.5 3.5H5.5M12.5 3.5V10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
            <button
              type="button"
              className="nav-burger"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="mobile-menu"
            initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: prefersReducedMotion() ? 0 : 0.6, ease: [0.76, 0, 0.24, 1] }}
          >
            <div>
              <p className="eyebrow text-sakura mb-5">Index</p>
              <div className="mobile-menu-links">
                {navLinks.map((link, i) => (
                  <motion.button
                    key={link.id}
                    type="button"
                    className="mobile-menu-link"
                    onClick={() => closeAndGo(link.id)}
                    initial={{ opacity: 0, y: 34 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.12 + i * 0.055, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <span>
                      {link.label}
                    </span>
                    <em>{link.index}</em>
                  </motion.button>
                ))}
              </div>
            </div>
            <div className="mobile-menu-foot">
              {socials.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">
                  {s.label} ↗
                </a>
              ))}
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
