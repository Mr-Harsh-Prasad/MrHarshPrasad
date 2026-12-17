import { requireDb } from '@/db';
import { siteSettings } from '@/db/schema';
import { NextResponse } from 'next/server';
import { unstable_cache } from 'next/cache';

// Get database instance (throws if not configured)
const db = requireDb();

// Cached version for public consumption
const getSettingsCached = unstable_cache(
  async () => {
    const settings = await db.query.siteSettings.findFirst();
    return settings;
  },
  ['site-settings-public'],
  {
    tags: ['site-settings', 'portfolio-data'],
    revalidate: 3600, // 1 hour fallback
  }
);

export async function GET() {
  try {
    const settings = await getSettingsCached();

    if (!settings) {
      // Return default settings
      return NextResponse.json({
        success: true,
        data: {
          themePrimaryColor: '#ccff00',
          themeSecondaryColor: '#00ffcc',
          themeAccentColor: '#88ff00',
          fontFamilyBase: 'Inter, system-ui, sans-serif',
          fontFamilyDisplay: 'Bebas Neue, sans-serif',
          fontFamilyMono: 'Space Mono, monospace',
          fontSizeBase: '16px',
          fontSizeScale: '1.2',
          animationPreference: 'fade-up',
          animationDuration: '0.6s',
          animationEasing: 'cubic-bezier(0.16, 1, 0.3, 1)',
          reducedMotion: false,
          heroTitle: 'Your Name',
          heroSubtitle: 'Your Title | Your Specialty',
          heroDescription: 'Building amazing things with modern technologies.',
          heroImageUrl: '',
          heroCtaText: 'View Work',
          heroCtaLink: '#projects',
          heroSecondaryCtaText: 'Contact Me',
          heroSecondaryCtaLink: '#contact',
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
          marqueeItems: [
            'Java', 'Spring Boot', 'Next.js', 'PostgreSQL', 'GSAP', 'TypeScript',
            'React', 'Tailwind CSS', 'Docker', 'AWS', 'Neon', 'Vercel'
          ],
          siteTitle: 'Portfolio',
          siteDescription: 'Personal portfolio',
          siteUrl: 'https://your-domain.com',
          githubUrl: 'https://github.com/yourusername',
          linkedinUrl: 'https://linkedin.com/in/yourusername',
          twitterUrl: '',
          email: 'you@example.com',
          footerText: 'Built with Next.js, React, and Tailwind CSS',
          footerShowGithub: true,
          footerShowLinkedin: true,
          isPublished: true,
          maintenanceMode: false,
        }
      });
    }

    return NextResponse.json({ success: true, data: settings });
  } catch (error) {
    console.error('Error fetching settings:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}
