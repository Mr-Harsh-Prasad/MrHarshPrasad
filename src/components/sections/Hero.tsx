"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useIntroGate } from "@/hooks/useIntroGate";
import { prefersReducedMotion, scrollToId } from "@/lib/scroll";
import { profile, roles } from "@/data/content";
import Magnetic from "@/components/ui/Magnetic";
import { ArrowDown, ArrowUpRight, DownloadIcon } from "@/components/ui/Icons";

/**
 * The Three.js canvas is expensive and touches window/document, so it is
 * dynamically imported with SSR disabled. Everything else renders on the server.
 */
const HeroCanvas = dynamic(
  () => import("./HeroCanvas").then((mod) => mod.HeroCanvas),
  { ssr: false }
);

const LETTERS = ["H", "A", "R", "S", "H"];

export default function Hero() {
  const ready = useIntroGate();
  const [introDone, setIntroDone] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  // Connect the signature intro to the hero: one continuous cinematic experience.
  useEffect(() => {
    const onIntroDone = () => setIntroDone(true);
    window.addEventListener("hp:intro:done", onIntroDone);
    return () => window.removeEventListener("hp:intro:done", onIntroDone);
  }, []);

  // Mouse position exposed as CSS variables so the HTML typography can react
  // to the cursor without blocking the 3D canvas.
  const onPointerMove = useCallback((e: PointerEvent) => {
    document.documentElement.style.setProperty(
      "--hero-mx",
      `${(e.clientX / window.innerWidth) * 100}%`
    );
    document.documentElement.style.setProperty(
      "--hero-my",
      `${(e.clientY / window.innerHeight) * 100}%`
    );
  }, []);

  useEffect(() => {
    window.addEventListener("pointermove", onPointerMove);
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [onPointerMove]);

  const goWork = () => scrollToId("work");
  const goContact = () => scrollToId("contact");

  return (
    <section
      ref={sectionRef}
      id="home"
      className="hero"
      data-nav-theme="dark"
      data-petals="high"
      aria-label="Introduction"
    >
      {/* 3D centrepiece — ink ribbon sculpture + integrated sakura */}
      <HeroCanvas introDone={introDone} ready={ready} />

      <div className="hero-html">
        <nav className="hero-nav" aria-label="Primary">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              scrollToId("work");
            }}
            className="hero-nav-logo"
            data-cursor="link"
          >
            H
          </a>
          <div className="hero-nav-meta" aria-hidden="true">
            <span>Portfolio · MMXXVI</span>
            <span>{profile.location} · {profile.coords}</span>
          </div>
        </nav>

        <main className="hero-main">
          <h1
            className="harsh-name"
            data-cursor="label"
            data-cursor-label="Harsh"
            aria-label={`${profile.firstName} ${profile.lastName}`}
          >
            {LETTERS.map((ch, i) => (
              <span key={i} className="harsh-letter" data-i={i}>
                {ch}
              </span>
            ))}
          </h1>

          <p className="hero-copy">
            <strong>{profile.firstName} {profile.lastName}.</strong>{" "}
            Creative developer and computer science undergraduate building
            interfaces where logic meets art.
          </p>

          <div className="hero-actions">
            <Magnetic>
              <a
                href="#work"
                onClick={(e) => {
                  e.preventDefault();
                  goWork();
                }}
                className="btn btn-solid"
                data-cursor="view"
                data-cursor-label="See work"
              >
                <span>Selected work</span>
                <ArrowDown size={13} />
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href={profile.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost"
                data-cursor="label"
                data-cursor-label="Résumé"
              >
                <span>Résumé</span>
                <DownloadIcon size={13} />
              </a>
            </Magnetic>
          </div>

          <div className="hero-scroll" onClick={() => goContact()}>
            <span className="hero-scroll-line" />
            <span>Say hello</span>
            <ArrowUpRight size={11} />
          </div>
        </main>

        <aside className="hero-meta" aria-hidden="true">
          <span className="hero-rotating" aria-label="Rotating role">
            {roles.map((role, i) => (
              <span key={i} className="hero-role">
                {role}
              </span>
            ))}
          </span>
          <span className="hero-coords">{profile.coords}</span>
        </aside>
      </div>

      <div className="hero-floor" aria-hidden="true" />
    </section>
  );
}
