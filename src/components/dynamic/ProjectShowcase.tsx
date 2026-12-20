'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, ExternalLink, GitBranch, Sparkles } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import SpotlightCard from '@/components/ui/SpotlightCard';
import SplitText from '@/components/ui/SplitText';
import { fallbackProjects } from '@/lib/fallback-content';

gsap.registerPlugin(ScrollTrigger);

interface Project {
  id: string;
  title: string;
  slug: string;
  description: string;
  shortDescription: string | null;
  imageUrl: string | null;
  thumbnailUrl: string | null;
  techStack: string[];
  liveLink: string | null;
  githubLink: string | null;
  isFeatured: boolean;
  startDate: string | null;
  endDate: string | null;
}

/**
 * ProjectShowcase — live database projects rendered as holographic 3D cards.
 *
 * Data flow is untouched: same `/api/public/projects` endpoint, same fields,
 * same `/projects/[slug]` routes and external links. Only the presentation
 * changed (spotlight tilt, parallax media, staggered ScrollTrigger entrance).
 */
export default function ProjectShowcase() {
  const { settings: themeSettings, isLoading } = useTheme();
  const [projects, setProjects] = useState<Project[]>([]);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    async function fetchProjects() {
      try {
        const res = await fetch('/api/public/projects', { cache: 'no-store' });
        const data = await res.json();
        if (data.success && Array.isArray(data.data) && data.data.length > 0) {
          setProjects(data.data);
        } else {
          setProjects(fallbackProjects);
        }
      } catch (error) {
        console.error('Failed to fetch projects:', error);
        setProjects(fallbackProjects);
      }
    }
    fetchProjects();
  }, []);

  /* Staggered 3D card entrance + scroll-linked media parallax */
  useEffect(() => {
    if (isLoading || prefersReducedMotion || projects.length === 0) return;
    const section = sectionRef.current;
    const grid = gridRef.current;
    if (!section || !grid) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('.project-card', grid);

      gsap.from(cards, {
        opacity: 0,
        y: 64,
        rotateX: -12,
        scale: 0.96,
        filter: 'blur(12px)',
        transformPerspective: 1200,
        duration: 1.05,
        ease: 'power4.out',
        stagger: 0.12,
        scrollTrigger: {
          trigger: grid,
          start: 'top 84%',
          toggleActions: 'play none none reverse',
        },
      });

      cards.forEach((card) => {
        const image = card.querySelector('.project-card__media img');
        if (image) {
          gsap.fromTo(
            image,
            { yPercent: -5 },
            {
              yPercent: 5,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.8,
              },
            }
          );
        }
      });
    }, section);

    return () => ctx.revert();
  }, [isLoading, projects, prefersReducedMotion]);

  const primaryColor = themeSettings?.themePrimaryColor || '#ccff00';

  const formatDate = (dateStr: string | null) => (dateStr ? new Date(dateStr).getFullYear().toString() : '');

  if (isLoading) {
    return (
      <section id="projects" className="section relative py-24 lg:py-32">
        <div className="light-sweep" aria-hidden="true" />
      <div className="container relative z-10">
          <div className="mb-16 animate-pulse lg:mb-20">
            <div className="mb-4 h-3 w-32 rounded-full bg-white/10" />
            <div className="h-10 w-64 rounded-xl bg-white/10" />
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {[0, 1, 2, 3].map((index) => (
              <div key={index} className="h-80 animate-pulse rounded-[22px] border border-white/10 bg-white/[0.04]" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!projects.length) return null;

  const featuredProjects = projects.filter((project) => project.isFeatured);
  const displayProjects = featuredProjects.length > 0 ? featuredProjects : projects;

  return (
    <section ref={sectionRef} id="projects" data-choreo="projects" className="section relative py-24 lg:py-32">
      {/* Section atmosphere */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background: `radial-gradient(50% 40% at 78% 12%, ${primaryColor}12 0%, transparent 62%),
                       radial-gradient(40% 36% at 12% 78%, rgba(0,255,204,0.07) 0%, transparent 66%)`,
        }}
      />

      <div className="container relative z-10">
        <div className="mb-14 flex flex-col justify-between gap-8 lg:mb-20 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="eyebrow-index mb-5">02 — Projects</span>
            <SplitText
              as="h2"
              text="Selected Work"
              play="scroll"
              className="section-title fluid-heading depth-text heading-godray block text-[clamp(2.4rem,5vw,4.2rem)]"
              stagger={0.08}
            />
            <p className="mt-5 max-w-xl text-white/45">
              A collection of projects showcasing various technologies and problem-solving approaches —
              each rendered straight from the admin database.
            </p>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-right">
              <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/30">Index</div>
              <div className="font-display text-3xl text-white/85" style={{ fontFamily: 'var(--font-display)' }}>
                {String(displayProjects.length).padStart(2, '0')}
              </div>
            </div>
            <div className="hairline h-12 w-16 rotate-90 opacity-60" />
          </div>
        </div>

        <div ref={gridRef} className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-7">
          {displayProjects.map((project, index) => {
            const image = project.thumbnailUrl || project.imageUrl;
            const isWide = index === 0 && displayProjects.length > 2;
            const year = formatDate(project.endDate) || formatDate(project.startDate);

            return (
              <div
                key={project.id}
                data-card="project"
                className={`card-entrance ${isWide ? 'md:col-span-2' : ''}`}
              >
                <SpotlightCard
                  as="article"
                  maxTilt={isWide ? 4 : 6}
                  cursorLabel="Open"
                  className="project-card group h-full"
                >
                <div className="flex h-full flex-col p-3">
                  {/* Media */}
                  <div data-card-parallax="media" className={`project-card__media relative overflow-hidden rounded-[16px] ${isWide ? 'aspect-[21/9]' : 'aspect-[16/10]'}`}>
                    {image ? (
                      <Image
                        src={image}
                        alt={project.title}
                        fill
                        sizes={isWide ? '(max-width: 768px) 100vw, 1100px' : '(max-width: 768px) 100vw, 560px'}
                        className="object-cover"
                        priority={index === 0}
                      />
                    ) : (
                      <div
                        className="absolute inset-0"
                        style={{
                          background: `radial-gradient(70% 70% at 30% 20%, ${primaryColor}33, transparent 60%), linear-gradient(140deg, #101014, #050506)`,
                        }}
                      >
                        <span
                          className="absolute left-6 top-6 text-6xl font-bold text-white/[0.08]"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {project.title.slice(0, 2)}
                        </span>
                      </div>
                    )}

                    <div className="project-card__media-veil" />

                    {/* Top row */}
                    <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="project-card__chip" style={{ borderColor: `${primaryColor}55`, color: primaryColor }}>
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        {project.isFeatured && (
                          <span
                            className="project-card__chip inline-flex items-center gap-1.5"
                            style={{ borderColor: `${primaryColor}66`, background: `${primaryColor}1a`, color: primaryColor }}
                          >
                            <Sparkles className="h-3 w-3" /> Featured
                          </span>
                        )}
                      </div>
                      {year && <span className="project-card__chip">{year}</span>}
                    </div>

                    {/* Bottom row */}
                    <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-4">
                      <div className="flex flex-wrap gap-1.5">
                        {project.techStack?.slice(0, isWide ? 5 : 3).map((tech) => (
                          <span key={tech} className="project-card__chip">
                            {tech}
                          </span>
                        ))}
                      </div>
                      <span className="project-card__arrow shrink-0">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>

                  {/* Copy */}
                  <div className="flex flex-1 flex-col px-3 pb-3 pt-5">
                    <div className="mb-2 flex items-start justify-between gap-4">
                      <h3
                        className="text-[1.35rem] font-bold leading-tight text-white transition-colors duration-300 group-hover:text-white"
                        style={{ fontFamily: 'var(--font-display)', letterSpacing: '-0.01em' }}
                      >
                        {project.title}
                      </h3>
                    </div>
                    <p className="line-clamp-2 max-w-xl text-sm leading-relaxed text-white/40">
                      {project.shortDescription || project.description}
                    </p>

                    <div className="mt-5 flex items-center gap-4 border-t border-white/[0.06] pt-4">
                      {project.liveLink && (
                        <a
                          href={project.liveLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="relative z-20 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/45 transition-colors hover:text-white"
                          data-cursor-label="Live"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> Live
                        </a>
                      )}
                      {project.githubLink && (
                        <a
                          href={project.githubLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="relative z-20 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/45 transition-colors hover:text-white"
                          data-cursor-label="Code"
                        >
                          <GitBranch className="h-3.5 w-3.5" /> Code
                        </a>
                      )}
                      <span
                        className="ml-auto inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                        style={{ color: primaryColor }}
                      >
                        Case study <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>

                  {/* Full-card link layer */}
                  <Link
                    href={`/projects/${project.slug}`}
                    className="absolute inset-0 z-10 rounded-[22px]"
                    aria-label={`Open ${project.title} case study`}
                    data-cursor-label="Open"
                  />
                </div>
                </SpotlightCard>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
