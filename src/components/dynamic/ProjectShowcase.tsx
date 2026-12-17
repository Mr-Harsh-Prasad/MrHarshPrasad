'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ExternalLink, GitBranch, Code2, ChevronRight } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import TiltCard3D from '@/components/ui/TiltCard3D';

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

export default function ProjectShowcase() {
  const { settings: themeSettings, isLoading } = useTheme();
  const [projects, setProjects] = useState<Project[]>([]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });
  
  const listRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const previewRef = useRef<HTMLDivElement>(null);
  const ctxRef = useRef<gsap.Context | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    async function fetchProjects() {
      try {
        const res = await fetch('/api/public/projects', { cache: 'no-store' });
        const data = await res.json();
        if (data.success && data.data) {
          setProjects(data.data);
        }
      } catch (error) {
        console.error('Failed to fetch projects:', error);
      }
    }
    fetchProjects();
  }, []);

  // GSAP Scroll-triggered row reveals + hover lens
  useEffect(() => {
    if (isLoading || !listRef.current || prefersReducedMotion || projects.length === 0) return;

    ctxRef.current = gsap.context(() => {
      const rows = rowRefs.current.filter(Boolean) as HTMLDivElement[];
      if (rows.length === 0) return;
      
      // Staggered entrance animation
      gsap.fromTo(rows,
        { opacity: 0, y: 40 },
        { 
          opacity: 1, 
          y: 0, 
          duration: 0.8, 
          ease: 'power4.out', 
          stagger: 0.1,
          scrollTrigger: {
            trigger: listRef.current,
            start: 'top 80%',
            end: 'bottom 20%',
            toggleActions: 'play none none reverse',
          }
        }
      );

      // Scroll-linked subtle parallax on rows
      rows.forEach((row, i) => {
        ScrollTrigger.create({
          trigger: row,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1,
          onUpdate: (self) => {
            const progress = self.progress;
            gsap.set(row, {
              y: (progress - 0.5) * 30,
            });
          }
        });
      });
    }, listRef);

    return () => {
      ctxRef.current?.revert();
    };
  }, [isLoading, projects, prefersReducedMotion]);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (prefersReducedMotion) return;
    const rect = listRef.current?.getBoundingClientRect();
    if (rect) {
      setMousePos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '';
    return new Date(dateStr).getFullYear().toString();
  };

  const primaryColor = themeSettings?.themePrimaryColor || '#ccff00';

  if (isLoading) {
    return (
      <section id="projects" className="section relative py-24 lg:py-32">
        <div className="container relative z-10">
          <div className="mb-16 lg:mb-20 animate-pulse">
            <div className="h-4 w-32 bg-white/10 rounded mb-4" />
            <div className="h-8 w-48 bg-white/10 rounded" />
          </div>
          <div className="space-y-4" ref={listRef}>
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-24 bg-white/5 rounded-xl border border-white/10 animate-pulse" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!projects.length) return null;

  const featuredProjects = projects.filter(p => p.isFeatured);
  const displayProjects = featuredProjects.length > 0 ? featuredProjects : projects;

  return (
    <section id="projects" className="section relative py-24 lg:py-32">
      <div className="container relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mb-16 lg:mb-20"
        >
          <span className="section-subtitle">Projects</span>
          <h2 className="section-title gradient-text depth-text">Selected Work</h2>
          <p className="text-gray-400 mt-4 max-w-2xl">
            A collection of projects showcasing various technologies and problem-solving approaches.
          </p>
        </motion.div>

        {/* Project List with Hover Lens */}
        <div 
          ref={listRef} 
          className="relative"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          {/* Floating Preview Lens */}
          <AnimatePresence mode="wait">
            {hoveredIndex !== null && displayProjects[hoveredIndex] && (
              <motion.div
                ref={previewRef}
                key={`preview-${hoveredIndex}`}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="fixed pointer-events-none z-50 w-96 h-60 rounded-2xl overflow-hidden glass-strong shadow-2xl"
                style={{
                  left: mousePos.x + 24,
                  top: mousePos.y - 300,
                  transform: 'translateY(-50%)',
                  borderColor: `${primaryColor}40`,
                  boxShadow: `0 0 80px ${primaryColor}22, 0 20px 60px rgba(0,0,0,0.8)`,
                }}
              >
                <div className="relative w-full h-full">
                  {(displayProjects[hoveredIndex].thumbnailUrl || displayProjects[hoveredIndex].imageUrl) && (
                    <Image
                      src={displayProjects[hoveredIndex].thumbnailUrl || displayProjects[hoveredIndex].imageUrl!}
                      alt={displayProjects[hoveredIndex].title}
                      fill
                      className="object-cover"
                      sizes="384px"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 p-4">
                    <h4 className="font-bold text-lg text-white mb-1">{displayProjects[hoveredIndex].title}</h4>
                    <p className="text-sm text-gray-300 line-clamp-2">
                      {displayProjects[hoveredIndex].shortDescription || displayProjects[hoveredIndex].description.slice(0, 120)}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Project Rows */}
          <div className="space-y-1" role="list" aria-label="Projects">
            {displayProjects.map((project, index) => (
              <motion.div
                ref={(el) => { rowRefs.current[index] = el; }}
                key={project.id}
                role="listitem"
                className={`group relative rounded-xl overflow-hidden transition-all duration-500 ${
                  hoveredIndex !== null && hoveredIndex !== index 
                    ? 'opacity-40 scale-[0.98] blur-sm' 
                    : ''
                }`}
                onMouseEnter={() => !prefersReducedMotion && setHoveredIndex(index)}
                onMouseLeave={() => !prefersReducedMotion && setHoveredIndex(null)}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              >
                {/* Background glow on hover */}
                <motion.div
                  className="absolute inset-0 -z-10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ 
                    background: `radial-gradient(ellipse at center, ${primaryColor}22 0%, transparent 70%)`,
                    filter: 'blur(40px)',
                  }}
                />

                {/* Row Content */}
                <TiltCard3D
                  maxTilt={3.5}
                  className="relative grid grid-cols-[auto_1fr_auto] gap-6 lg:gap-8 items-center px-6 py-6 bg-white/5 border border-white/10 hover:border-white/20 rounded-xl"
                >
                  {/* Left: Year & Featured Badge */}
                  <div className="flex flex-col items-start gap-2 lg:w-20 shrink-0">
                    {project.isFeatured && (
                      <span className="px-2 py-0.5 text-xs font-medium rounded-full"
                            style={{ backgroundColor: `${primaryColor}20`, color: primaryColor, border: `1px solid ${primaryColor}40` }}>
                        Featured
                      </span>
                    )}
                    {project.startDate && (
                      <span className="text-sm font-mono text-gray-500 group-hover:text-gray-300 transition-colors">
                        {formatDate(project.startDate)}
                      </span>
                    )}
                  </div>

                  {/* Center: Project Info */}
                  <div className="min-w-0 flex-1">
                    <Link 
                      href={`/projects/${project.slug}`}
                      className="group inline-block"
                    >
                      <h3 className="text-xl lg:text-2xl font-bold text-white group-hover:text-lime-400 transition-colors mb-2">
                        {project.title}
                      </h3>
                      <p className="text-gray-400 text-base lg:text-lg leading-relaxed max-w-3xl">
                        {project.shortDescription || project.description.slice(0, 180)}...
                      </p>
                    </Link>
                    
                    {/* Tech Tags */}
                    <div className="flex flex-wrap gap-2 mt-4">
                      {project.techStack.slice(0, 6).map((tech, i) => (
                        <motion.span
                          key={i}
                          initial={{ opacity: 0, scale: 0.8 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                          viewport={{ once: true }}
                          transition={{ delay: 0.1 * i }}
                          className="px-3 py-1 text-sm bg-white/5 border border-white/10 rounded-full text-gray-300 hover:border-lime-400/50 hover:text-lime-400 transition-all duration-300 group-hover:bg-white/10"
                        >
                          {tech}
                        </motion.span>
                      ))}
                      {project.techStack.length > 6 && (
                        <span className="px-3 py-1 text-sm bg-white/5 border border-white/10 rounded-full text-gray-500">
                          +{project.techStack.length - 6}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right: Action Arrow */}
                  <Link
                    href={`/projects/${project.slug}`}
                    className="lg:w-16 shrink-0 flex items-center justify-end"
                    aria-label={`View ${project.title} details`}
                  >
                    <motion.button
                      className="relative w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-white/10 group-hover:border-white/20 transition-all duration-300"
                      whileHover={{ scale: 1.1, rotate: 180 }}
                      whileTap={{ scale: 0.95 }}
                      aria-label="View project"
                    >
                      <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-white transition-colors" />
                      {/* Ring */}
                      <motion.div
                        className="absolute inset-0 rounded-full border"
                        style={{ borderColor: `${primaryColor}40` }}
                        animate={{ scale: [1, 1.3], opacity: [0.4, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
                      />
                    </motion.button>
                  </Link>
                </TiltCard3D>

                {/* Hairline Separator */}
                <div className="absolute bottom-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
              </motion.div>
            ))}
          </div>

          {/* View All Link */}
          {projects.length > displayProjects.length && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-12 text-center"
            >
              <Link href="/projects" className="btn-secondary btn-3d inline-flex items-center gap-2">
                View All Projects
                <Code2 className="w-4 h-4" />
              </Link>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}