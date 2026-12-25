"use client";

import Image from "next/image";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";
import SectionEdge from "@/components/ui/SectionEdge";
import Hanko from "@/components/ui/Hanko";
import { profile, services, stats } from "@/data/content";
import { ArrowUpRight } from "@/components/ui/Icons";
import { scrollToId } from "@/lib/scroll";

const STATEMENT =
  "I'm Harsh — a computer science undergrad who believes discipline is a design tool, and code is how I turn logic into something you can feel.";

const ACCENT = new Set(["Harsh", "discipline", "feel."]);

function Word({
  word,
  index,
  count,
  progress,
}: {
  word: string;
  index: number;
  count: number;
  progress: MotionValue<number>;
}) {
  const start = (index / count) * 0.78;
  const end = start + 0.22;
  const opacity = useTransform(progress, [start, end], [0.13, 1]);
  const clean = word.replace(/[.,]/g, "");
  const accent = ACCENT.has(clean);
  return (
    <motion.span className="w" style={{ opacity }}>
      {accent ? <em>{word}</em> : word}
      {index < count - 1 ? " " : ""}
    </motion.span>
  );
}

export default function About() {
  const statementRef = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: statementRef,
    offset: ["start 0.86", "end 0.42"],
  });

  const words = STATEMENT.split(" ");

  return (
    <section
      id="about"
      className="section-paper section-pad"
      data-nav-theme="light"
      data-petals="normal"
    >
      <SectionEdge color="var(--ink)" />

      <div className="container-x relative z-10">
        <div className="section-head">
          <div className="section-meta eyebrow">
            <span className="num">01</span>
            <span>About</span>
          </div>
          <span className="eyebrow opacity-50">The person behind the pixels</span>
        </div>

        <p ref={statementRef} className="about-statement">
          {words.map((word, i) => (
            <Word
              key={`${word}-${i}`}
              word={word}
              index={i}
              count={words.length}
              progress={scrollYProgress}
            />
          ))}
        </p>

        <div className="about-grid">
          {/* Portrait */}
          <motion.div
            className="about-photo-wrap"
            initial={{ opacity: 0, y: 46 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-90px" }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="about-photo">
              <span className="about-photo-tape" aria-hidden="true" />
              <div className="about-photo-frame">
                <Image
                  src="/portrait.webp"
                  alt="Harsh Prasad standing on a lawn at sunset in a Taekwondo dobok with a black belt"
                  fill
                  sizes="(max-width: 1024px) 90vw, 42vw"
                  priority={false}
                />
              </div>
              <div className="about-photo-cap">
                <div>
                  <strong>Harsh Prasad</strong>
                  1st Dan Black Belt · Taekwondo
                  <br />
                  Ghaziabad, India
                </div>
                <Hanko className="w-12 h-12 shrink-0" />
              </div>
            </div>
          </motion.div>

          {/* Bio + services */}
          <motion.div
            className="about-bio"
            initial={{ opacity: 0, y: 46 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-90px" }}
            transition={{ duration: 1, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="lead">
              I&apos;m <strong>Harsh Prasad</strong> — a B.Tech Computer Science
              Engineering student at IMS Engineering College, Ghaziabad, and the
              Vice President of the GFG Student Chapter on campus.
            </p>
            <p>
              I spend my time building full-stack products, teaching machines to
              read a Taekwondo kick, and designing interfaces that feel as
              considered as they look. From an anti-cheat coding platform to a
              library for students to a site you can&apos;t stop scrolling — I care
              about the craft in the details.
            </p>
            <p>
              Away from the keyboard, I&apos;m on the mats. Martial arts taught me
              the thing I bring to every build: <strong>show up, repeat, refine.</strong>
            </p>

            <div className="services" aria-label="What I do">
              {services.map((service, i) => (
                <button
                  type="button"
                  className="service-row"
                  key={service.title}
                  onClick={() => scrollToId("work")}
                >
                  <span className="idx">0{i + 1}</span>
                  <span className="name">{service.title}</span>
                  <span className="desc">{service.copy}</span>
                  <ArrowUpRight size={15} className="arrow" />
                </button>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Stats */}
        <div className="about-stats">
          {stats.map((stat, i) => (
            <motion.div
              className="stat"
              key={stat.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.8, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="stat-val">{stat.value}</span>
              <span className="stat-label">{stat.label}</span>
            </motion.div>
          ))}
        </div>

        <div className="about-quote">
          <blockquote>{profile.quote}</blockquote>
          <cite>— Harsh Prasad</cite>
        </div>
      </div>
    </section>
  );
}
