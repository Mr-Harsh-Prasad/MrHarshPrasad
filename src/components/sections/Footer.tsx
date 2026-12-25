"use client";

import { useEffect, useState } from "react";
import SectionEdge from "@/components/ui/SectionEdge";
import Hanko from "@/components/ui/Hanko";
import { ArrowUpRight } from "@/components/ui/Icons";
import { navLinks, profile, socials } from "@/data/content";
import { scrollToId, scrollToTop } from "@/lib/scroll";

export default function Footer() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    const update = () => setTime(fmt.format(new Date()));
    update();
    const id = window.setInterval(update, 30000);
    return () => window.clearInterval(id);
  }, []);

  const onMegaClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    window.dispatchEvent(
      new CustomEvent("hp:petals:burst", {
        detail: { x: r.left + r.width / 2, y: r.top + r.height / 2, count: 20 },
      })
    );
    scrollToTop();
  };

  return (
    <footer className="footer" data-nav-theme="dark">
      <SectionEdge color="var(--paper)" />

      <div className="container-x relative z-10">
        <div className="footer-top">
          <div>
            <div className="footer-brand">
              Let&apos;s build something <em>worth remembering.</em>
            </div>
            <div className="mt-7 flex items-center gap-3">
              <Hanko className="w-10 h-10 shrink-0" />
              <span className="eyebrow text-paper/50 leading-relaxed">
                Harsh Prasad
                <br />
                Ghaziabad, India
              </span>
            </div>
          </div>

          <div className="footer-col">
            <h4>Explore</h4>
            <ul>
              {navLinks.map((link) => (
                <li key={link.id}>
                  <button type="button" onClick={() => scrollToId(link.id)}>
                    <span className="opacity-40 text-[10px] font-mono">
                      {link.index}
                    </span>
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4>Elsewhere</h4>
            <ul>
              {socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer">
                    {s.label}
                    <ArrowUpRight size={11} />
                  </a>
                </li>
              ))}
              <li>
                <a href={`mailto:${profile.email}`}>Email</a>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Local time</h4>
            <div className="footer-clock">{time || "--:--"}</div>
            <div className="footer-clock-sub">
              Asia/Kolkata · IST
              <br />
              {profile.coords}
              <br />
              Open to opportunities
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        className="footer-mega"
        onClick={onMegaClick}
        aria-label="Harsh — back to top"
        data-cursor="label"
        data-cursor-label="Top"
      >
        HARSH
        <span className="mega-flow" aria-hidden="true">
          HARSH
        </span>
      </button>

      <div className="container-x relative z-10">
        <div className="footer-bottom">
          <span>© 2026 Harsh Prasad — All rights reserved</span>
          <span className="hidden sm:inline">Ink, petals &amp; a little code</span>
          <button type="button" onClick={scrollToTop}>
            Back to top
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M8 13.5V2.5M8 2.5L3.5 7M8 2.5L12.5 7"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </footer>
  );
}
