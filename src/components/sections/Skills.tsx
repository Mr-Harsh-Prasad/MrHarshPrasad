"use client";

import { motion } from "framer-motion";
import SectionEdge from "@/components/ui/SectionEdge";
import { skillGroups } from "@/data/content";
import { ArrowDown } from "@/components/ui/Icons";
import { scrollToId } from "@/lib/scroll";

const totalTools = skillGroups.reduce((n, g) => n + g.items.length, 0);

export default function Skills() {
  return (
    <section
      id="skills"
      className="section-dark section-pad"
      data-nav-theme="dark"
      data-petals="normal"
    >
      <SectionEdge color="var(--paper)" />

      <div className="container-x relative z-10">
        <div className="section-head">
          <div className="section-meta eyebrow">
            <span className="num">02</span>
            <span>Arsenal</span>
          </div>
          <span className="eyebrow opacity-50">Tools · Languages · Craft</span>
        </div>

        <div className="mt-9 md:mt-12 flex flex-wrap items-end justify-between gap-6">
          <motion.h2
            className="h-display text-[clamp(3rem,8vw,8.4rem)] m-0"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            The toolkit
            <br />
            <em className="text-sakura">behind the craft.</em>
          </motion.h2>
          <motion.p
            className="max-w-[34ch] text-[15px] leading-relaxed text-paper/60 mb-2"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            Languages I think in, frameworks I build with, and the tools that give
            the work its sharp edges.
          </motion.p>
        </div>

        <div className="skills-list">
          {skillGroups.map((group, gi) => (
            <motion.div
              className="skill-group"
              key={group.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-70px" }}
              transition={{ duration: 0.85, delay: gi * 0.06, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="skill-idx">{group.index}</span>
              <h3 className="skill-title">
                {group.title}
                <em>{group.note}</em>
              </h3>
              <div className="skill-chips">
                {group.items.map((item, ii) => (
                  <motion.span
                    className="skill-chip"
                    key={item}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.08 + ii * 0.035 }}
                  >
                    {item}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="skills-foot">
          <span>
            {totalTools} tools · 03 disciplines · always sharpening
          </span>
          <button
            type="button"
            className="inline-flex items-center gap-2 bg-transparent border-0 text-paper/70 hover:text-sakura transition-colors cursor-pointer eyebrow p-0"
            onClick={() => scrollToId("work")}
          >
            See it in the work
            <ArrowDown size={12} />
          </button>
        </div>
      </div>
    </section>
  );
}
