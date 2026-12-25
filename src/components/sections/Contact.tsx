"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import SectionEdge from "@/components/ui/SectionEdge";
import Magnetic from "@/components/ui/Magnetic";
import Hanko from "@/components/ui/Hanko";
import {
  ArrowUpRight,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
} from "@/components/ui/Icons";
import { profile, socials } from "@/data/content";

function burstFrom(el: Element | null, count: number) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  window.dispatchEvent(
    new CustomEvent("hp:petals:burst", {
      detail: { x: r.left + r.width / 2, y: r.top + r.height / 2, count },
    })
  );
}

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const copyEmail = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(profile.email);
      ok = true;
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = profile.email;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        ta.remove();
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setCopied(true);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <section
      id="contact"
      className="section-paper section-pad"
      data-nav-theme="light"
      data-petals="high"
    >
      <SectionEdge color="var(--ink)" />

      <div className="container-x relative z-10">
        <div className="section-head">
          <div className="section-meta eyebrow">
            <span className="num">05</span>
            <span>Contact</span>
          </div>
          <span className="eyebrow opacity-50">No forms — just write</span>
        </div>

        <div className="contact-head">
          <motion.h2
            className="contact-title"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            variants={{
              hidden: {},
              show: { transition: { staggerChildren: 0.12 } },
            }}
          >
            <span className="block overflow-hidden pb-[0.06em] -mb-[0.06em]">
              <motion.span
                className="block"
                variants={{
                  hidden: { y: "112%" },
                  show: {
                    y: "0%",
                    transition: { duration: 1.15, ease: [0.16, 1, 0.3, 1] },
                  },
                }}
              >
                Have an idea?
              </motion.span>
            </span>
            <span className="contact-line2 block overflow-hidden pb-[0.09em] -mb-[0.09em]">
              <motion.span
                className="inline-block"
                variants={{
                  hidden: { y: "112%" },
                  show: {
                    y: "0%",
                    transition: { duration: 1.15, ease: [0.16, 1, 0.3, 1] },
                  },
                }}
              >
                Let&apos;s make it <em>bloom.</em>
              </motion.span>
            </span>
          </motion.h2>

          <motion.div
            className="contact-sub"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.9, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="max-w-[48ch] m-0">
              Whether it&apos;s an internship, a collaboration or a problem worth
              solving — my inbox is open.
            </p>
            <span className="availability">
              <i />
              Open to opportunities — 2026
            </span>
          </motion.div>
        </div>

        <div className="contact-grid">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="contact-mail-label">( Write to me )</div>
            <Magnetic strength={0.1}>
              <a
                className="contact-mail"
                href={`mailto:${profile.email}`}
                data-cursor="label"
                data-cursor-label="Say hi"
              >
                {profile.email}
              </a>
            </Magnetic>

            <div className="contact-actions">
              <Magnetic>
                <a className="btn btn-dark" href={`mailto:${profile.email}`}>
                  <span>Start a conversation</span>
                  <ArrowUpRight size={13} />
                </a>
              </Magnetic>
              <button
                type="button"
                className={`copy-btn ${copied ? "is-copied" : ""}`}
                onClick={copyEmail}
              >
                {copied ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
                <span aria-live="polite">{copied ? "Copied" : "Copy email"}</span>
              </button>
              <Magnetic>
                <a
                  className="btn btn-dark"
                  href={profile.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Résumé</span>
                  <DownloadIcon size={13} />
                </a>
              </Magnetic>
            </div>

            <p className="contact-note">
              The fastest way to reach me is email. Send a project, a question,
              or just a note — I read everything, and I&apos;d love to hear what
              you&apos;re building.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.9, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="contact-socials">
              {socials.map((s) => (
                <a
                  key={s.label}
                  className="social-row"
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="link"
                >
                  <span className="social-name">{s.label}</span>
                  <span className="social-handle">{s.handle}</span>
                  <ArrowUpRight size={17} />
                </a>
              ))}
            </div>

            <button
              type="button"
              className="contact-seal-btn"
              data-cursor="label"
              data-cursor-label="Petals"
              onClick={(e) => burstFrom(e.currentTarget, 26)}
            >
              <Hanko />
              <span>
                Press the seal —
                <br />
                send some petals
              </span>
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
