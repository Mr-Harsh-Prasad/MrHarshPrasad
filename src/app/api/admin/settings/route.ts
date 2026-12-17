import { auth } from '@/app/api/auth/[...nextauth]/route';
import { requireDb } from '@/db';
import { siteSettings } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { revalidateTag } from 'next/cache';

const db = requireDb();

// Validation schema matching the Server Action
const settingsSchema = z.object({
  themePrimaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  themeSecondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  themeAccentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  fontFamilyBase: z.string().max(100).optional(),
  fontFamilyDisplay: z.string().max(100).optional(),
  fontFamilyMono: z.string().max(100).optional(),
  fontSizeBase: z.string().max(10).optional(),
  fontSizeScale: z.string().max(20).optional(),
  animationPreference: z.string().max(50).optional(),
  animationDuration: z.string().max(20).optional(),
  animationEasing: z.string().max(50).optional(),
  reducedMotion: z.boolean().optional(),
  heroTitle: z.string().max(200).optional(),
  heroSubtitle: z.string().max(500).optional(),
  heroDescription: z.string().max(1000).optional(),
  heroImageUrl: z.string().url().optional().or(z.literal('')),
  heroCtaText: z.string().max(50).optional(),
  heroCtaLink: z.string().max(100).optional(),
  heroSecondaryCtaText: z.string().max(50).optional(),
  heroSecondaryCtaLink: z.string().max(100).optional(),
  heroEyebrowText: z.string().max(150).optional(),
  heroEyebrowDotColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  heroHeadlineLine1: z.string().max(200).optional(),
  heroHeadlineHighlight1: z.string().max(100).optional(),
  heroHeadlineLine2: z.string().max(200).optional(),
  heroHeadlineHighlight2: z.string().max(100).optional(),
  heroCenterpieceUrl: z.string().url().max(500).optional().or(z.literal('')).nullable(),
  heroCenterpieceType: z.enum(['auto', 'image', '3d', 'fallback']).optional(),
  heroCenterpieceAlt: z.string().max(200).optional(),
  heroSubcopyLine1: z.string().max(200).optional(),
  heroSubcopyLine2: z.string().max(200).optional(),
  marqueeItems: z.array(z.string().max(100)).optional(),
  siteTitle: z.string().max(100).optional(),
  siteDescription: z.string().max(500).optional(),
  siteUrl: z.string().url().optional(),
  githubUrl: z.string().url().optional().or(z.literal('')),
  linkedinUrl: z.string().url().optional().or(z.literal('')),
  twitterUrl: z.string().url().optional().or(z.literal('')),
  email: z.string().email().optional().or(z.literal('')),
  footerText: z.string().max(200).optional(),
  footerShowGithub: z.boolean().optional(),
  footerShowLinkedin: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  maintenanceMode: z.boolean().optional(),
});

const CACHE_TAGS = {
  siteSettings: 'site-settings',
  all: 'portfolio-data',
} as const;

function invalidateCache() {
  revalidateTag(CACHE_TAGS.all, 'default');
  revalidateTag(CACHE_TAGS.siteSettings, 'default');
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const settings = await db.query.siteSettings.findFirst();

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

export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validated = settingsSchema.parse(body);
    
    const existing = await db.query.siteSettings.findFirst();

    let result;
    if (existing) {
      [result] = await db
        .update(siteSettings)
        .set({ ...validated, updatedAt: new Date() })
        .where(eq(siteSettings.id, existing.id))
        .returning();
    } else {
      [result] = await db.insert(siteSettings).values(validated).returning();
    }

    // Invalidate cache tags for instant updates
    revalidateTag(CACHE_TAGS.all, 'default');
    revalidateTag(CACHE_TAGS.siteSettings, 'default');

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error('Error updating settings:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues.map(e => e.message).join(', ') },
        { status: 400 }
      );
    }
    const errorMessage = error instanceof Error ? error.message : 'Failed to update settings';
    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
}
