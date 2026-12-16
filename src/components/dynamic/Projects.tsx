'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { GitBranch, ExternalLink, Code2 } from 'lucide-react';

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
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] } },
};

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);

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
      } finally {
        setIsLoading(false);
      }
    }
    fetchProjects();
  }, []);

  if (isLoading) {
    return (
      <section id="projects" className="section relative">
        <div className="bg-projects-theme" />
        <div className="container relative z-10">
          <div className="mb-16 lg:mb-20 animate-pulse">
            <div className="h-4 w-32 bg-white/10 rounded mb-4" />
            <div className="h-8 w-48 bg-white/10 rounded" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            {[1, 2].map((i) => (
              <div key={i} className="shiny-card p-6 h-80 animate-pulse">
                <div className="aspect-video bg-white/5 rounded-xl mb-6" />
                <div className="h-6 w-48 bg-white/10 rounded mb-2" />
                <div className="h-4 w-64 bg-white/10 rounded mb-4" />
                <div className="flex flex-wrap gap-2 mb-6">
                  {[1, 2, 3].map((j) => <div key={j} className="h-6 w-20 bg-white/5 rounded-full" />)}
                </div>
                <div className="h-1 w-24 bg-white/10 rounded" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!projects.length) return null;

  const featuredProjects = projects.filter(p => p.isFeatured);
  const regularProjects = projects.filter(p => !p.isFeatured);
  const displayProjects = featuredProjects.length > 0 ? featuredProjects : regularProjects;

  return (
    <section id="projects" className="section relative">
      <div className="bg-projects-theme" />
      
      <div className="container relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mb-16 lg:mb-20"
        >
          <span className="section-subtitle">Projects</span>
          <h2 className="section-title gradient-text">Selected Work</h2>
          <p className="text-gray-400 mt-4 max-w-2xl">
            A collection of projects I&apos;ve built, showcasing various technologies and problem-solving approaches.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8"
        >
          {displayProjects.map((project) => (
            <motion.article
              key={project.id}
              variants={itemVariants}
              className="group relative"
            >
              <Link
                href={`/projects/${project.slug}`}
                className="block shiny-card h-full group p-6"
              >
                {/* Project Image */}
                {(project.thumbnailUrl || project.imageUrl) && (
                  <div className="relative aspect-video mb-6 overflow-hidden rounded-xl">
                    <Image
                      src={project.thumbnailUrl || project.imageUrl!}
                      alt={project.title}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                    {project.isFeatured && (
                      <span className="absolute top-4 left-4 px-2 py-1 text-xs font-medium bg-lime-400/20 text-lime-400 border border-lime-400/30 rounded">
                        Featured
                      </span>
                    )}
                  </div>
                )}

                {/* Project Content */}
                <div className="flex flex-col h-full">
                  <h3 className="text-xl font-bold mb-2 group-hover:text-lime-400 transition-colors">
                    {project.title}
                  </h3>
                  
                  <p className="text-gray-400 text-sm mb-4 flex-1 leading-relaxed">
                    {project.shortDescription || project.description.slice(0, 150)}...
                  </p>

                  {/* Tech Stack */}
                  <div className="flex flex-wrap gap-2 mb-6">
                    {project.techStack.slice(0, 6).map((tech, i) => (
                      <span key={i} className="px-3 py-1 text-xs bg-white/5 border border-white/10 rounded-full text-gray-300 hover:border-lime-400/50 hover:text-lime-400 transition-colors">
                        {tech}
                      </span>
                    ))}
                    {project.techStack.length > 6 && (
                      <span className="px-3 py-1 text-xs bg-white/5 border border-white/10 rounded-full text-gray-500">
                        +{project.techStack.length - 6}
                      </span>
                    )}
                  </div>

                  {/* Links */}
                  <div className="flex items-center gap-4 pt-4 border-t border-white/10">
                    {project.liveLink && (
                      <a
                        href={project.liveLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-gray-400 hover:text-lime-400 transition-colors"
                      >
                        <ExternalLink className="w-4 h-4 flex-shrink-0" />
                        Live Demo
                      </a>
                    )}
                    {project.githubLink && (
                      <a
                        href={project.githubLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-gray-400 hover:text-lime-400 transition-colors"
                      >
                        <GitBranch className="w-4 h-4 flex-shrink-0" />
                        Code
                      </a>
                    )}
                  </div>
                </div>
              </Link>
            </motion.article>
          ))}
        </motion.div>

        {regularProjects.length > featuredProjects.length && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-12 text-center"
          >
            <Link href="/projects" className="btn-secondary inline-flex items-center gap-2">
              View All Projects
              <Code2 className="w-4 h-4" />
            </Link>
          </motion.div>
        )}
      </div>
    </section>
  );
}
