'use client';

import { ReactNode, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { ThemeProvider } from '@/components/ThemeProvider';
import SmoothScroll from '@/components/ui/SmoothScroll';
import CustomCursor from '@/components/ui/CustomCursor';
import FilmGrain from '@/components/ui/FilmGrain';
import ScrollProgress from '@/components/ui/ScrollProgress';
import RevealEngine from '@/components/ui/RevealEngine';
import SectionChoreographer from '@/components/ui/SectionChoreographer';
import CinematicIntro from '@/components/ui/CinematicIntro';
import SakuraPetals from '@/components/ui/SakuraPetals';
import EditorialNavbar from '@/components/ui/EditorialNavbar';

/**
 * ExperienceShell — every client-side chrome layer of the site in one place.
 *
 * The root layout stays a server component; only this shell hydrates. Admin
 * routes keep the ThemeProvider (so the admin theme variables still apply)
 * but the navbar hides itself there.
 */
export default function ExperienceShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAdmin = Boolean(pathname?.startsWith('/admin'));

  // Admin keeps a normal cursor + no overlays; public pages get the full stage.
  useEffect(() => {
    document.documentElement.dataset.admin = isAdmin ? 'true' : 'false';
  }, [isAdmin]);

  if (isAdmin) {
    return (
      <SmoothScroll>
        <ThemeProvider>{children}</ThemeProvider>
      </SmoothScroll>
    );
  }

  return (
    <SmoothScroll>
      <ThemeProvider>
        <a href="#main" className="skip-to-content">
          Skip to content
        </a>

        {/* Title card (once per session, reduced-motion safe) */}
        <CinematicIntro />

        {/* Persistent atmosphere */}
        <FilmGrain />
        <div className="noise-overlay" aria-hidden="true" />
        <SakuraPetals />

        {/* Chrome */}
        <ScrollProgress />
        <EditorialNavbar />

        {/* Scroll choreography */}
        <RevealEngine />
        <SectionChoreographer />

        {children}

        {/* Above everything */}
        <CustomCursor />
      </ThemeProvider>
    </SmoothScroll>
  );
}
