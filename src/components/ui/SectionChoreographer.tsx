'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * SectionChoreographer — one bespoke ScrollTrigger routine per section.
 *
 * Every section opts in with `data-choreo="<variant>"` and marks its animated
 * children with `data-choreo-item`. A single mounted instance then runs:
 *
 *   skills       fan open in 3D, alternating column drift, chip cascade
 *   experience   clip-path wipe from the left, scrubbed timeline rail, dot pops
 *   education    blur-to-sharp bloom, slow rotation parallax
 *   achievements upward flip (rotateX) stack, alternating vertical drift
 *   contact      panels bloom out of blur, counter-slide, heading drift
 *   projects     heading drift + per-card rotation parallax (card entrance is
 *                handled inside ProjectShowcase for the image sweep)
 *
 * Sections are re-scanned as client-fetched content arrives, nothing is ever
 * left hidden, and mobile only receives the entrance (no parallax scrubs).
 */
export default function SectionChoreographer() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const tweens: gsap.core.Tween[] = [];
    const done = new Set<HTMLElement>();
    let scanTimer = 0;

    const track = (tween: gsap.core.Tween) => {
      tweens.push(tween);
      return tween;
    };

    const scan = () => {
      const isMobile = window.matchMedia('(max-width: 767px)').matches;

      document.querySelectorAll<HTMLElement>('[data-choreo]').forEach((section) => {
        const variant = section.dataset.choreo;
        const items = gsap.utils.toArray<HTMLElement>('[data-choreo-item]', section);
        // Skeleton state: wait for the fetched content before choreographing.
        if (!variant || items.length === 0 || done.has(section)) return;
        done.add(section);

        const heading = section.querySelector<HTMLElement>('.heading-godray');
        const isProjects = variant === 'projects';

        const driftHeading = (to: number, rotation = 0) => {
          if (!heading) return;
          track(
            gsap.fromTo(
              heading,
              { yPercent: 0, rotate: -rotation },
              {
                yPercent: to,
                rotate: rotation,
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
        };

        const revealTrigger = {
          trigger: isProjects ? section : items[0],
          start: isProjects ? 'top 90%' : 'top 84%',
          toggleActions: 'play none none reverse',
        };

        switch (variant) {
          case 'skills': {
            track(
              gsap.from(items, {
                opacity: 0,
                y: 92,
                x: (index: number) => (index % 2 === 0 ? -46 : 46),
                rotateY: (index: number) => (index % 2 === 0 ? 20 : -20),
                rotateX: 9,
                scale: 0.93,
                transformPerspective: 1500,
                transformOrigin: '50% 100%',
                duration: 1.15,
                ease: 'power4.out',
                stagger: 0.1,
                scrollTrigger: { ...revealTrigger, trigger: items[0] },
              })
            );

            // Chip cascade inside each card, just behind the card arrival.
            const chips = section.querySelectorAll<HTMLElement>('.skill-card span');
            if (chips.length) {
              track(
                gsap.from(chips, {
                  opacity: 0,
                  y: 10,
                  scale: 0.94,
                  duration: 0.5,
                  ease: 'power2.out',
                  stagger: 0.018,
                  delay: 0.35,
                  scrollTrigger: { ...revealTrigger, trigger: items[0] },
                })
              );
            }

            if (!isMobile) {
              items.forEach((item, index) => {
                track(
                  gsap.to(item, {
                    yPercent: index % 2 === 0 ? -6 : 6,
                    ease: 'none',
                    scrollTrigger: {
                      trigger: item,
                      start: 'top bottom',
                      end: 'bottom top',
                      scrub: 1.2,
                    },
                  })
                );
              });
            }

            driftHeading(-14, 1.2);
            break;
          }

          case 'experience': {
            const rail = section.querySelector<HTMLElement>('.exp-rail');
            if (rail) {
              track(
                gsap.fromTo(
                  rail,
                  { scaleY: 0 },
                  {
                    scaleY: 1,
                    ease: 'none',
                    scrollTrigger: {
                      trigger: items[0],
                      start: 'top 74%',
                      end: 'bottom 60%',
                      scrub: 0.7,
                    },
                  }
                )
              );
            }

            track(
              gsap.fromTo(
                items,
                {
                  opacity: 0,
                  x: -84,
                  clipPath: 'inset(0% 100% 0% 0%)',
                  rotateY: 6,
                  transformPerspective: 1400,
                  transformOrigin: '0% 50%',
                },
                {
                  opacity: 1,
                  x: 0,
                  clipPath: 'inset(0% 0% 0% 0%)',
                  rotateY: 0,
                  duration: 1.2,
                  ease: 'power4.out',
                  stagger: 0.16,
                  scrollTrigger: { trigger: items[0], start: 'top 84%', toggleActions: 'play none none reverse' },
                }
              )
            );

            const dots = section.querySelectorAll<HTMLElement>('.exp-dot');
            if (dots.length) {
              track(
                gsap.from(dots, {
                  scale: 0,
                  opacity: 0,
                  duration: 0.65,
                  ease: 'back.out(2.2)',
                  stagger: 0.16,
                  scrollTrigger: { trigger: items[0], start: 'top 82%', toggleActions: 'play none none reverse' },
                })
              );
            }

            driftHeading(10, -1);
            break;
          }

          case 'education': {
            track(
              gsap.fromTo(
                items,
                { opacity: 0, y: 84, scale: 0.955, filter: 'blur(16px)' },
                {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  filter: 'blur(0px)',
                  duration: 1.25,
                  ease: 'power4.out',
                  stagger: 0.16,
                  scrollTrigger: { trigger: items[0], start: 'top 86%', toggleActions: 'play none none reverse' },
                }
              )
            );

            if (!isMobile) {
              items.forEach((item, index) => {
                track(
                  gsap.to(item, {
                    rotateY: index % 2 === 0 ? 2.4 : -2.4,
                    rotateX: 1.2,
                    transformPerspective: 1600,
                    ease: 'none',
                    scrollTrigger: {
                      trigger: item,
                      start: 'top bottom',
                      end: 'bottom top',
                      scrub: 1.4,
                    },
                  })
                );
              });
            }

            driftHeading(-12, 0.8);
            break;
          }

          case 'achievements': {
            track(
              gsap.from(items, {
                opacity: 0,
                y: 96,
                rotateX: 26,
                scale: 0.96,
                transformPerspective: 1300,
                transformOrigin: '50% 0%',
                duration: 1.15,
                ease: 'power4.out',
                stagger: 0.12,
                scrollTrigger: { trigger: items[0], start: 'top 86%', toggleActions: 'play none none reverse' },
              })
            );

            if (!isMobile) {
              items.forEach((item, index) => {
                track(
                  gsap.to(item, {
                    yPercent: index % 2 === 0 ? -4 : 4,
                    ease: 'none',
                    scrollTrigger: {
                      trigger: item,
                      start: 'top bottom',
                      end: 'bottom top',
                      scrub: 1.3,
                    },
                  })
                );
              });
            }

            driftHeading(-9, -0.6);
            break;
          }

          case 'contact': {
            track(
              gsap.fromTo(
                items,
                { opacity: 0, y: 72, scale: 0.972, filter: 'blur(16px)' },
                {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  filter: 'blur(0px)',
                  duration: 1.2,
                  ease: 'power4.out',
                  stagger: 0.16,
                  scrollTrigger: { trigger: items[0], start: 'top 88%', toggleActions: 'play none none reverse' },
                }
              )
            );

            // The two panels slide in opposite directions for a "doors open" feel.
            items.forEach((item, index) => {
              track(
                gsap.fromTo(
                  item,
                  { xPercent: index === 0 ? -2.5 : 2.5 },
                  {
                    xPercent: 0,
                    duration: 1.4,
                    ease: 'expo.out',
                    scrollTrigger: { trigger: items[0], start: 'top 88%', toggleActions: 'play none none reverse' },
                  }
                )
              );
            });

            driftHeading(-10, 0.7);
            break;
          }

          case 'projects': {
            if (!isMobile) {
              const cards = gsap.utils.toArray<HTMLElement>('.project-card', section);
              cards.forEach((card, index) => {
                track(
                  gsap.to(card, {
                    rotateY: index % 2 === 0 ? -1.8 : 1.8,
                    rotateX: 0.8,
                    transformPerspective: 1800,
                    ease: 'none',
                    scrollTrigger: {
                      trigger: card,
                      start: 'top bottom',
                      end: 'bottom top',
                      scrub: 1.6,
                    },
                  })
                );
              });
            }
            driftHeading(-8, 0.5);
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
      tweens.forEach((tween) => {
        tween.scrollTrigger?.kill();
        tween.kill();
      });
    };
  }, []);

  return null;
}
