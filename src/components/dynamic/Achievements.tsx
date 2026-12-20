'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { Award, Calendar, ExternalLink, Copy } from 'lucide-react';
import TiltCard3D from '@/components/ui/TiltCard3D';
import { fallbackAchievements } from '@/lib/fallback-content';

interface Achievement {
  id: string;
  title: string;
  issuer: string | null;
  description: string | null;
  imageUrl: string | null;
  credentialUrl: string | null;
  credentialId: string | null;
  issueDate: string | null;
  expiryDate: string | null;
}

const formatDate = (dateStr: string | null) => {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] } },
};

export default function Achievements() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchAchievements() {
      try {
        const res = await fetch('/api/public/achievements', { cache: 'no-store' });
        const data = await res.json();
        if (data.success && Array.isArray(data.data) && data.data.length > 0) {
          setAchievements(data.data);
        } else {
          setAchievements(fallbackAchievements);
        }
      } catch (error) {
        console.error('Failed to fetch achievements:', error);
        setAchievements(fallbackAchievements);
      } finally {
        setIsLoading(false);
      }
    }
    fetchAchievements();
  }, []);

  if (isLoading) {
    return (
      <section id="achievements" className="section relative">
        <div className="bg-code-theme" />
        <div className="container relative z-10">
          <div className="mb-16 lg:mb-20 animate-pulse">
            <div className="h-4 w-32 bg-white/10 rounded mb-4" />
            <div className="h-8 w-48 bg-white/10 rounded" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2].map((i) => (
              <div key={i} className="shiny-card p-6 animate-pulse">
                <div className="flex gap-6">
                  <div className="w-32 h-32 bg-white/5 rounded-xl" />
                  <div className="flex-1">
                    <div className="h-6 w-48 bg-white/10 rounded mb-2" />
                    <div className="h-4 w-64 bg-white/10 rounded mb-4" />
                    <div className="h-4 w-40 bg-white/10 rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!achievements.length) return null;

  return (
    <section id="achievements" className="section relative">
      <div className="bg-code-theme" />
      
      <div className="container relative z-10" data-reveal="depth">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mb-16 lg:mb-20"
        >
          <span className="section-subtitle">Achievements</span>
          <h2 className="section-title gradient-text depth-text">Certifications & Awards</h2>
          <p className="text-gray-400 mt-4 max-w-2xl">
            Professional certifications and recognitions that validate my expertise.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {achievements.map((ach) => (
            <motion.article
              key={ach.id}
              variants={itemVariants}
            >
              <TiltCard3D className="shiny-card relative overflow-hidden p-6 h-full">
              <div className="flex gap-6">
                {/* Certificate Image */}
                {ach.imageUrl && (
                  <div className="relative w-32 h-32 md:w-40 md:h-40 flex-shrink-0 rounded-xl overflow-hidden bg-white/5 border border-white/10">
                    <Image
                      src={ach.imageUrl}
                      alt={ach.title}
                      fill
                      className="object-cover"
                      sizes="160px"
                    />
                  </div>
                )}

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Award className="w-5 h-5 text-lime-400" />
                      <h3 className="font-bold text-lg">{ach.title}</h3>
                    </div>
                    {ach.issuer && (
                      <p className="text-lime-400 font-medium mb-2">{ach.issuer}</p>
                    )}
                    {ach.description && (
                      <p className="text-gray-400 text-sm mb-4 line-clamp-3">{ach.description}</p>
                    )}

                    <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                      {ach.issueDate && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          Issued: {formatDate(ach.issueDate)}
                        </span>
                      )}
                      {ach.expiryDate && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          Expires: {formatDate(ach.expiryDate)}
                        </span>
                      )}
                      {ach.credentialId && (
                        <span className="flex items-center gap-1 font-mono">
                          ID: {ach.credentialId}
                        </span>
                      )}
                    </div>
                  </div>

                  {(ach.credentialUrl || ach.credentialId) && (
                    <div className="flex items-center gap-3 pt-4 border-t border-white/10">
                      {ach.credentialUrl && (
                        <a
                          href={ach.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-3d flex items-center gap-2 px-4 py-2 text-sm bg-white/5 border border-white/10 rounded-lg text-gray-400 hover:border-lime-400/50 hover:text-lime-400 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4" />
                          Verify Credential
                        </a>
                      )}
                      {ach.credentialId && (
                        <button
                          className="btn-3d flex items-center gap-2 px-4 py-2 text-sm bg-white/5 border border-white/10 rounded-lg text-gray-400 hover:border-lime-400/50 hover:text-lime-400 transition-colors"
                          onClick={() => navigator.clipboard.writeText(ach.credentialId!)}
                        >
                          <Copy className="w-4 h-4" />
                          Copy ID
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
              </TiltCard3D>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
