"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import SectionEdge from "@/components/ui/SectionEdge";
import Magnetic from "@/components/ui/Magnetic";
import { ArrowUpRight, PlusIcon } from "@/components/ui/Icons";
import { profile, projects } from "@/data/content";

export default function Projects() {
  const [openId, setOpenId] = useState<string | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const mouse = useRef({ x: 0, y: 0 });
  const pos = useRef({ x: 0, y: 0 });
  const vel = useRef(0);
  const started = useRef(false);

  const toggle = (id: string) => {
    setOpenId((cur) => (cur === id ? null : id));
  };

  // Floating image preview that trails the cursor (desktop only)
  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;
    if (window.innerWidth < 1025) return;

    let raf = 0;
    const onMove = (e: PointerEvent) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;
      if (!started.current) {
        started.current = true;
        pos.current.x = e.clientX + 40;
        pos.current.y = e.clientY;
      }
    };
    const tick = () => {
      const el = previewRef.current;
      if (el) {
        const prevX = pos.current.x;
        pos.current.x += (mouse.current.x + 48 - pos.current.x) * 0.14;
        pos.current.y += (mouse.current.y - pos.current.y) * 0.14;
        const dx = pos.current.x - prevX;
        vel.current += (dx * 0.35 - vel.current) * 0.12;
        const rot = Math.max(-9, Math.min(9, vel.current * 1.2));
        el.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0) translate(0, -50%) rotate(${rot.toFixed(2)}deg)`;

        // liquid image displacement — preview image warps based on cursor offset
        const img = el.querySelector("img");
        if (img) {
          const r = el.getBoundingClientRect();
          const cx = mouse.current.x - (r.left + r.width / 2);
          const cy = mouse.current.y - (r.top + r.height / 2);
          const dist = Math.min(Math.hypot(cx, cy) / 120, 1);
          const ang = Math.atan2(cy, cx);
          const push = 1 + dist * 0.06;
          const pull = 1 - dist * 0.04;
          const skewX = Math.sin(ang) * dist * 4;
          const skewY = Math.cos(ang) * dist * 3;
          img.style.transform = `scale(${push.toFixed(3)}, ${pull.toFixed(3)}) skew(${skewX.toFixed(2)}deg, ${skewY.toFixed(2)}deg)`;
          img.style.transition = "none";
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  const handleEnter = useCallback((i: number, e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    setHovered(i);
  }, []);

  const activePreview =
    hovered !== null && projects[hovered].id !== openId ? projects[hovered] : null;

  return (
    <section
      id="work"
      className="section-paper section-pad"
      data-nav-theme="light"
      data-petals="normal"
    >
      <SectionEdge color="var(--ink)" />

      <div className="container-x relative z-10">
        <div className="section-head">
          <div className="section-meta eyebrow">
            <span className="num">03</span>
            <span>Selected Work</span>
          </div>
          <span className="eyebrow opacity-50">06 projects · 2024 — Present</span>
        </div>

        <div className="projects-intro">
          <motion.h2
            className="projects-title"
            initial={{ opacity: 0, y: 44 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            Things I&apos;ve built
            <br />
            <em>with intent.</em>
          </motion.h2>
          <motion.p
            className="projects-note"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            A small archive of products, experiments and late-night builds —
            hover to peek, click to open the case file.
          </motion.p>
        </div>

        <div
          className="project-list"
          ref={listRef}
          onPointerLeave={() => setHovered(null)}
        >
          {projects.map((project, i) => {
            const isOpen = openId === project.id;
            const isHover = hovered === i;
            return (
              <motion.article
                key={project.id}
                className={`project-row ${isHover ? "is-hover" : ""} ${isOpen ? "is-open" : ""}`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.8, delay: i * 0.04, ease: [0.16, 1, 0.3, 1] }}
              >
                <button
                  type="button"
                  className="project-head"
                  aria-expanded={isOpen}
                  aria-controls={`project-panel-${project.id}`}
                  data-cursor="view"
                  data-cursor-label={isOpen ? "Close" : "View project"}
                  onPointerEnter={(e) => handleEnter(i, e)}
                  onFocus={() => {
                    if (window.matchMedia("(pointer: fine)").matches) setHovered(i);
                  }}
                  onBlur={() => setHovered((h) => (h === i ? null : h))}
                  onClick={() => toggle(project.id)}
                >
                  <span className="project-idx">{project.index}</span>
                  <span className="project-main">
                    <span className="project-thumb-inline" aria-hidden="true">
                      <Image
                        src={project.image}
                        alt=""
                        fill
                        sizes="(max-width: 1024px) 92vw, 1px"
                      />
                    </span>
                    <span className="project-title">
                      <span className="swap">{project.title}</span>
                    </span>
                  </span>
                  <span className="project-cat">{project.category}</span>
                  <span className="project-arrow" aria-hidden="true">
                    <PlusIcon size={15} />
                  </span>
                </button>

                <div className="project-panel" id={`project-panel-${project.id}`}>
                  <div className="project-panel-inner">
                    <div className="project-panel-body" inert={!isOpen}>
                      <div className="project-panel-art">
                        <Image
                          src={project.image}
                          alt={project.imageAlt}
                          fill
                          sizes="(max-width: 1024px) 100vw, 46vw"
                        />
                      </div>
                      <div className="project-panel-copy">
                        <p>{project.description}</p>
                        <div className="project-tech" aria-label="Technologies">
                          {project.tech.map((t) => (
                            <span key={t}>{t}</span>
                          ))}
                        </div>
                        <div className="project-links">
                          {project.live && (
                            <a
                              className="btn btn-dark"
                              href={project.live}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <span>Visit live</span>
                              <ArrowUpRight size={13} />
                            </a>
                          )}
                          {project.github && (
                            <a
                              className="btn btn-dark"
                              href={project.github}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <span>View on GitHub</span>
                              <ArrowUpRight size={13} />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}

          {/* Floating preview */}
          <div
            ref={previewRef}
            className={`project-preview ${activePreview ? "is-on" : ""}`}
            aria-hidden="true"
          >
            {activePreview && (
              <>
                <Image
                  key={activePreview.id}
                  src={activePreview.image}
                  alt=""
                  fill
                  sizes="440px"
                />
                <span className="project-preview-tag">{activePreview.shortTitle}</span>
              </>
            )}
          </div>
        </div>

        <div className="projects-foot">
          <p>More experiments and forks live on GitHub.</p>
          <Magnetic>
            <a
              className="btn btn-dark"
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>Browse GitHub</span>
              <ArrowUpRight size={13} />
            </a>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
