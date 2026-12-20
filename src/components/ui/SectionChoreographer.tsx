'use client';

/**
 * SectionChoreographer — section-level motion only.
 *
 * Card-level entrances, tilt and glare now belong to `CardPhysics`, so this
 * engine handles the things that belong to a *section* rather than a card:
 * heading drift, the experience timeline rail, node pops and the skill-chip
 * cascade. It waits for client-fetched content, animates each section once and
 * tears every trigger down on unmount.
 */

import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const DRIFT: Record<string, { to: number; rotation: number }> = {
  skills: { to: -14, rotation: 1.2 },
  experience: { to: 10, rotation: -1 },
  education: { to: -12, rotation: 0.8 },
  achievements: { to: -9, rotation: -0.6 },
  contact: { to: -10, rotation: 0.7 },
  projects: { to: -8, rotation: 0.5 },
};

const CONTENT_SELECTOR =
  '[data-card], .project-card, .skill-card, .exp-card, .edu-card, .ach-card, .contact-panel';

export default function SectionChoreographer() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const triggers: ScrollTrigger[] = [];
    const tweens: gsap.core.Tween[] = [];
    const done = new Set<HTMLElement>();
    let scanTimer = 0;

    const scan = () => {
      const isMobile = window.matchMedia('(max-width: 767px)').matches;

      document.querySelectorAll<HTMLElement>('[data-choreo]').forEach((section) => {
        const variant = section.dataset.choreo;
        if (!variant || done.has(section)) return;

        /* Still showing a skeleton — wait for the fetched rows. */
        if (!section.querySelector(CONTENT_SELECTOR)) return;

        done.add(section);

        const heading = section.querySelector<HTMLElement>('.heading-godray');
        const drift = DRIFT[variant];

        if (heading && drift) {
          tweens.push(
            gsap.fromTo(
              heading,
              { yPercent: 0, rotate: -drift.rotation },
              {
                yPercent: drift.to,
                rotate: drift.rotation,
                ease: 'none',
                scrollTrigger: {
                  trigger: section,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: isMobile ? true : 1.15,
                },
              }
            )
          );
        }

        switch (variant) {
          case 'skills': {
            /* Chips cascade a beat after their card lands. */
            section.querySelectorAll<HTMLElement>('.skill-card').forEach((card, index) => {
              const chips = card.querySelectorAll<HTMLElement>('.shiny-card span');
              if (!chips.length) return;

              triggers.push(
                ScrollTrigger.create({
                  trigger: card,
                  start: 'top 88%',
                  once: true,
                  onEnter: () => {
                    gsap.from(chips, {
                      opacity: 0,
                      y: 10,
                      scale: 0.94,
                      duration: 0.5,
                      ease: 'power2.out',
                      stagger: 0.018,
                      delay: isMobile ? 0.12 : 0.32 + (index % 3) * 0.05,
                      overwrite: 'auto',
                    });
                  },
                })
              );
            });
            break;
          }

          case 'experience': {
            const rail = section.querySelector<HTMLElement>('.exp-rail');
            if (rail) {
              tweens.push(
                gsap.fromTo(
                  rail,
                  { scaleY: 0 },
                  {
                    scaleY: 1,
                    ease: 'none',
                    scrollTrigger: {
                      trigger: section,
                      start: 'top 76%',
                      end: 'bottom 65%',
                      scrub: 0.7,
                    },
                  }
                )
              );
            }

            section.querySelectorAll<HTMLElement>('.exp-card').forEach((card) => {
              const dot = card.querySelector<HTMLElement>('.exp-dot');
              if (!dot) return;

              triggers.push(
                ScrollTrigger.create({
                  trigger: card,
                  start: 'top 88%',
                  once: true,
                  onEnter: () => {
                    gsap.from(dot, {
                      scale: 0,
                      opacity: 0,
                      duration: 0.65,
                      ease: 'back.out(2.2)',
                      overwrite: 'auto',
                    });
                  },
                })
              );
            });
            break;
          }

          default:
            break;
        }
      });

      ScrollTrigger.refresh();
    };

    const schedule = () => {
      window.clearTimeout(scanTimer);
      scanTimer = window.setTimeout(scan, 220);
    };

    const initial = window.setTimeout(scan, 260);
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.clearTimeout(initial);
      window.clearTimeout(scanTimer);
      observer.disconnect();
      triggers.forEach((trigger) => trigger.kill());
      tweens.forEach((tween) => {
        tween.scrollTrigger?.kill();
        tween.kill();
      });
    };
  }, []);

  return null;
}
