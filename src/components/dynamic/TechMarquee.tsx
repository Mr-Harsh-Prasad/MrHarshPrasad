'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { useTheme } from '@/components/ThemeProvider';

interface MarqueeItem {
  label: string;
  color?: string;
}

export default function TechMarquee() {
  const { settings: themeSettings, isLoading } = useTheme();
  
  // Derive items directly from themeSettings to avoid setState in effect
  const items = useMemo<MarqueeItem[]>(() => {
    if (themeSettings?.marqueeItems) {
      return themeSettings.marqueeItems.map(label => ({ label }));
    }
    return [];
  }, [themeSettings]);
  
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });
  const marqueeRef = useRef<HTMLDivElement>(null);
  const ctxRef = useRef<gsap.Context | null>(null);

  // GSAP Infinite Marquee
  useEffect(() => {
    if (!marqueeRef.current || prefersReducedMotion || items.length === 0) return;

    const track = marqueeRef.current.querySelector('.marquee-track') as HTMLElement;
    if (!track) return;

    ctxRef.current = gsap.context(() => {
      // Duplicate items for seamless loop
      const itemElements = track.querySelectorAll('.marquee-item');
      const itemWidth = itemElements[0]?.getBoundingClientRect().width || 0;
      const gap = 48; // gap between items
      const totalWidth = (itemWidth + gap) * items.length;

      // Clone items for seamless loop
      const clones = Array.from(itemElements).map(el => el.cloneNode(true));
      clones.forEach(clone => track.appendChild(clone));

      gsap.to(track, {
        x: -totalWidth,
        duration: items.length * 1.5,
        ease: 'none',
        repeat: -1,
        modifiers: {
          x: gsap.utils.unitize(x => `${x % totalWidth}px`),
        },
      });
    }, marqueeRef);

    return () => {
      ctxRef.current?.revert();
    };
  }, [items, prefersReducedMotion]);

  if (isLoading || items.length === 0) {
    return (
      <div className="w-full overflow-hidden bg-black/50 border-y border-white/10 py-6" role="img" aria-label="Technology stack marquee">
        <div className="marquee-track flex gap-12 animate-pulse" style={{ width: 'max-content' }}>
          {['Java', 'Spring Boot', 'Next.js', 'PostgreSQL', 'GSAP', 'TypeScript'].map((item, i) => (
            <div key={i} className="marquee-item flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full whitespace-nowrap">
              <div className="w-8 h-8 bg-white/10 rounded" />
              <span className="text-sm font-medium text-gray-400">{item}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const primaryColor = themeSettings?.themePrimaryColor || '#ccff00';

  return (
    <div 
      className="w-full overflow-hidden bg-gradient-to-b from-black via-black/80 to-black border-y border-white/10 py-6"
      role="img" 
      aria-label="Technology stack and ecosystem"
    >
      {/* Edge Fade Masks */}
      <div className="absolute left-0 top-0 bottom-0 w-32 pointer-events-none" 
           style={{ maskImage: 'linear-gradient(to right, black, transparent)' }} />
      <div className="absolute right-0 top-0 bottom-0 w-32 pointer-events-none" 
           style={{ maskImage: 'linear-gradient(to left, black, transparent)' }} />

      <div ref={marqueeRef} className="relative">
        <div className="marquee-track flex items-center gap-12 whitespace-nowrap will-change-transform" style={{ width: 'max-content' }}>
          {items.map((item, i) => (
            <motion.div
              key={`${item.label}-${i}`}
              className="marquee-item flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full whitespace-nowrap transition-all duration-300 group"
              style={{ borderColor: `${primaryColor}30` }}
              whileHover={{ scale: 1.05, y: -2 }}
              transition={{ duration: 0.2 }}
            >
              <span className="relative w-2 h-2 rounded-full" style={{ backgroundColor: primaryColor }} />
              <span className="text-sm font-medium font-mono tracking-wider text-gray-300 group-hover:text-white transition-colors">
                {item.label}
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Subtle Labels */}
      <div className="absolute left-0 right-0 bottom-0 flex justify-between px-8 pb-4 pointer-events-none">
        <span className="text-xs font-mono tracking-widest uppercase text-gray-600">Technologies</span>
        <span className="text-xs font-mono tracking-widest uppercase text-gray-600">Ecosystem</span>
      </div>
    </div>
  );
}