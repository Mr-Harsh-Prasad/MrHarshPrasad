'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

interface ThemeSettings {
  themePrimaryColor: string;
  themeSecondaryColor: string;
  themeAccentColor: string;
  fontFamilyBase: string;
  fontFamilyDisplay: string;
  fontFamilyMono: string;
  fontSizeBase: string;
  fontSizeScale: string;
  animationDuration: string;
  animationEasing: string;
  reducedMotion: boolean;
  // New Askane-style hero fields
  heroEyebrowText: string;
  heroEyebrowDotColor: string;
  heroHeadlineLine1: string;
  heroHeadlineHighlight1: string;
  heroHeadlineLine2: string;
  heroHeadlineHighlight2: string;
  heroCenterpieceUrl: string;
  heroCenterpieceType: string;
  heroCenterpieceAlt: string;
  heroSubcopyLine1: string;
  heroSubcopyLine2: string;
  heroCtaText: string;
  heroCtaLink: string;
  heroSecondaryCtaText: string;
  heroSecondaryCtaLink: string;
  // Marquee
  marqueeItems: string[];
  // Site metadata
  siteTitle: string;
  siteDescription: string;
  siteUrl: string;
}

const defaultSettings: ThemeSettings = {
  themePrimaryColor: '#ccff00',
  themeSecondaryColor: '#00ffcc',
  themeAccentColor: '#88ff00',
  fontFamilyBase: 'Inter, system-ui, sans-serif',
  fontFamilyDisplay: 'Bebas Neue, sans-serif',
  fontFamilyMono: 'Space Mono, monospace',
  fontSizeBase: '16px',
  fontSizeScale: '1.2',
  animationDuration: '0.6s',
  animationEasing: 'cubic-bezier(0.16, 1, 0.3, 1)',
  reducedMotion: false,
  heroEyebrowText: 'Full-Stack Engineer & Creative Developer',
  heroEyebrowDotColor: '#ccff00',
  heroHeadlineLine1: 'Engineered by',
  heroHeadlineHighlight1: 'logic',
  heroHeadlineLine2: 'Crafted for',
  heroHeadlineHighlight2: 'humans',
  heroCenterpieceUrl: '',
  heroCenterpieceType: 'auto',
  heroCenterpieceAlt: 'Interactive centerpiece',
  heroSubcopyLine1: 'Building performant, accessible web experiences',
  heroSubcopyLine2: 'with modern tech & thoughtful design',
  heroCtaText: 'View Projects',
  heroCtaLink: '#projects',
  heroSecondaryCtaText: 'Get in Touch',
  heroSecondaryCtaLink: '#contact',
  marqueeItems: [
    'Java', 'Spring Boot', 'Next.js', 'PostgreSQL', 'GSAP', 'TypeScript',
    'React', 'Tailwind CSS', 'Docker', 'AWS', 'Neon', 'Vercel'
  ],
  siteTitle: 'Portfolio',
  siteDescription: 'Personal portfolio',
  siteUrl: 'https://your-domain.com',
};

const ThemeContext = createContext<{
  settings: ThemeSettings;
  isLoading: boolean;
  refresh: () => Promise<void>;
}>({
  settings: defaultSettings,
  isLoading: true,
  refresh: async () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<ThemeSettings>(defaultSettings);
  const [isLoading, setIsLoading] = useState(true);

  const applySettings = (s: ThemeSettings) => {
    if (typeof document === 'undefined') return;
    
    const root = document.documentElement;
    root.style.setProperty('--accent-primary', s.themePrimaryColor);
    root.style.setProperty('--accent-secondary', s.themeSecondaryColor);
    root.style.setProperty('--accent-tertiary', s.themeAccentColor);
    root.style.setProperty('--font-body', s.fontFamilyBase);
    root.style.setProperty('--font-display', s.fontFamilyDisplay);
    root.style.setProperty('--font-mono', s.fontFamilyMono);
    root.style.setProperty('--base-font-size', s.fontSizeBase);
    root.style.setProperty('--font-scale', s.fontSizeScale);
    root.style.setProperty('--animation-duration', s.reducedMotion ? '0.01ms' : s.animationDuration);
    root.style.setProperty('--ease-expo', s.animationEasing);

    // Calculate glow colors from primary
    const r = parseInt(s.themePrimaryColor.slice(1, 3), 16);
    const g = parseInt(s.themePrimaryColor.slice(3, 5), 16);
    const b = parseInt(s.themePrimaryColor.slice(5, 7), 16);
    root.style.setProperty('--accent-glow', `rgba(${r}, ${g}, ${b}, 0.4)`);
    root.style.setProperty('--border-glow', `rgba(${r}, ${g}, ${b}, 0.3)`);
    root.style.setProperty('--shadow-glow', `0 0 50px rgba(${r}, ${g}, ${b}, 0.4)`);
    root.style.setProperty('--shadow-lime', `0 0 30px rgba(${r}, ${g}, ${b}, 0.25)`);

    // Handle reduced motion
    if (s.reducedMotion) {
      root.style.setProperty('--animation-duration', '0.01ms');
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings', { cache: 'no-store' });
      const data = await res.json();
      if (data.success && data.data) {
        const newSettings = {
          themePrimaryColor: data.data.themePrimaryColor || defaultSettings.themePrimaryColor,
          themeSecondaryColor: data.data.themeSecondaryColor || defaultSettings.themeSecondaryColor,
          themeAccentColor: data.data.themeAccentColor || defaultSettings.themeAccentColor,
          fontFamilyBase: data.data.fontFamilyBase || defaultSettings.fontFamilyBase,
          fontFamilyDisplay: data.data.fontFamilyDisplay || defaultSettings.fontFamilyDisplay,
          fontFamilyMono: data.data.fontFamilyMono || defaultSettings.fontFamilyMono,
          fontSizeBase: data.data.fontSizeBase || defaultSettings.fontSizeBase,
          fontSizeScale: data.data.fontSizeScale || defaultSettings.fontSizeScale,
          animationDuration: data.data.animationDuration || defaultSettings.animationDuration,
          animationEasing: data.data.animationEasing || defaultSettings.animationEasing,
          reducedMotion: data.data.reducedMotion ?? defaultSettings.reducedMotion,
          // New Askane-style hero fields
          heroEyebrowText: data.data.heroEyebrowText || defaultSettings.heroEyebrowText,
          heroEyebrowDotColor: data.data.heroEyebrowDotColor || defaultSettings.heroEyebrowDotColor,
          heroHeadlineLine1: data.data.heroHeadlineLine1 || defaultSettings.heroHeadlineLine1,
          heroHeadlineHighlight1: data.data.heroHeadlineHighlight1 || defaultSettings.heroHeadlineHighlight1,
          heroHeadlineLine2: data.data.heroHeadlineLine2 || defaultSettings.heroHeadlineLine2,
          heroHeadlineHighlight2: data.data.heroHeadlineHighlight2 || defaultSettings.heroHeadlineHighlight2,
          heroCenterpieceUrl: data.data.heroCenterpieceUrl || defaultSettings.heroCenterpieceUrl,
          heroCenterpieceType: data.data.heroCenterpieceType || defaultSettings.heroCenterpieceType,
          heroCenterpieceAlt: data.data.heroCenterpieceAlt || defaultSettings.heroCenterpieceAlt,
          heroSubcopyLine1: data.data.heroSubcopyLine1 || defaultSettings.heroSubcopyLine1,
          heroSubcopyLine2: data.data.heroSubcopyLine2 || defaultSettings.heroSubcopyLine2,
          heroCtaText: data.data.heroCtaText || defaultSettings.heroCtaText,
          heroCtaLink: data.data.heroCtaLink || defaultSettings.heroCtaLink,
          heroSecondaryCtaText: data.data.heroSecondaryCtaText || defaultSettings.heroSecondaryCtaText,
          heroSecondaryCtaLink: data.data.heroSecondaryCtaLink || defaultSettings.heroSecondaryCtaLink,
          // Marquee
          marqueeItems: data.data.marqueeItems || defaultSettings.marqueeItems,
          // Site metadata
          siteTitle: data.data.siteTitle || defaultSettings.siteTitle,
          siteDescription: data.data.siteDescription || defaultSettings.siteDescription,
          siteUrl: data.data.siteUrl || defaultSettings.siteUrl,
        };
        setSettings(newSettings);
        applySettings(newSettings);
      }
    } catch (error) {
      console.error('Failed to fetch theme settings:', error);
      applySettings(defaultSettings);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const refresh = async () => {
    await fetchSettings();
  };

  return (
    <ThemeContext.Provider value={{ settings, isLoading, refresh }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
