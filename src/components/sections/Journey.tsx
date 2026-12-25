"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import SectionEdge from "@/components/ui/SectionEdge";
import Hanko from "@/components/ui/Hanko";
import { milestones, timeline } from "@/data/content";
import { ArrowUpRight } from "@/components/ui/Icons";

export default function Journey() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 0.82", "end 0.62"],
  });
  const scaleY = useSpring(scrollYProgress, { stiffness: 90, damping: 24, restDelta: 0.001 });

  return (
    <section
      id="journey"
      className="section-dark section-pad"
      data-nav-theme="dark"
      data-petals="normal"
    >
      <SectionEdge color="var(--paper)" />

      <div className="container-x relative z-10">
        <div className="section-head">
          <div className="section-meta eyebrow">
            <span className="num">04</span>
            <span>Journey</span>
          </div>
          <span className="eyebrow opacity-50">Education · Leadership · Milestones</span>
        </div>

        <div className="mt-9 md:mt-12 flex flex-wrap items-end justify-between gap-6">
          <motion.h2
            className="h-display text-[clamp(3rem,8vw,8.4rem)] m-0"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            Built in
            <br />
            <em className="text-sakura">chapters.</em>
          </motion.h2>
          <p className="max-w-[34ch] text-[15px] leading-relaxed text-paper/60 mb-2">
            Still a student, already leading. The short story so far — degrees,
            a chapter, a few certificates, and two milestones I&apos;m proud of.
          </p>
        </div>

        <div className="timeline" ref={timelineRef}>
          <div className="timeline-rail" aria-hidden="true">
            <motion.div className="timeline-rail-fill" style={{ scaleY }} />
          </div>

          {timeline.map((entry, i) => (
            <motion.article
              className="timeline-entry"
              key={`${entry.year}-${entry.title}`}
              initial={{ opacity: 0, y: 34 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-70px" }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="timeline-year" aria-hidden="true">
                {entry.year}
              </div>
              <div>
                <span className="timeline-kind">
                  {entry.kind} — {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="timeline-title">{entry.title}</h3>
                <p className="timeline-org">
                  {entry.org}
                  <span>{entry.period}</span>
                </p>
                <ul className="timeline-points">
                  {entry.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                {entry.links && (
                  <div className="timeline-links">
                    {entry.links.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {link.label} ↗
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </motion.article>
          ))}
        </div>

        {/* Milestones */}
        <div className="milestones">
          {milestones.map((m, i) => (
            <motion.article
              className="milestone"
              key={m.headline}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-70px" }}
              transition={{ duration: 0.9, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="milestone-stamp" aria-hidden="true">
                {i === 0 ? <Hanko char="1D" /> : null}
              </span>
              <span className="milestone-tag">{m.tag}</span>
              <h3 className="milestone-headline">{m.headline}</h3>
              <div className="milestone-sub">{m.sub}</div>
              <p>{m.description}</p>
              <div className="milestone-tags">
                {m.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
              {i === 0 && (
                <p className="!mt-6 !text-[13px] italic opacity-70">
                  “The more you sweat in training, the less you bleed in combat.”
                </p>
              )}
            </motion.article>
          ))}
        </div>

        <motion.div
          className="mt-10 flex flex-wrap items-center justify-between gap-4 text-paper/45"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <span className="eyebrow">Certificates &amp; posts on LinkedIn</span>
          <a
            className="eyebrow inline-flex items-center gap-2 text-paper/80 hover:text-sakura transition-colors no-underline"
            href="https://www.linkedin.com/in/mrharshprasad"
            target="_blank"
            rel="noopener noreferrer"
          >
            View profile
            <ArrowUpRight size={12} />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
