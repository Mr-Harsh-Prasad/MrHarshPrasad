/**
 * Core Seeding Logic
 * 
 * This module exports pure seeding functions that can be used by:
 * - `scripts/seed.ts` (CLI)
 * - `scripts/init-db.ts` (auto-init)
 * - Server Actions (admin "Initialize Database" button)
 * 
 * All functions accept a Drizzle database instance as parameter
 * to support both pooled and unpooled connections.
 */

import { siteSettings, projects, experiences, educations, skills, achievements, users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import type { NeonHttpDatabase } from 'drizzle-orm/neon-http';
import * as schema from '@/db/schema';

type Database = NeonHttpDatabase<typeof schema>;

export interface SeedOptions {
  /** Admin email from env */
  adminEmail: string;
  /** Admin password from env or generated */
  adminPassword: string;
  /** Whether to skip creating sample content */
  skipSampleContent?: boolean;
  /** Custom site URL for defaults */
  siteUrl?: string;
  /** Custom site title for defaults */
  siteTitle?: string;
}

/**
 * Seed the database with default settings and optional sample content.
 * Idempotent - safe to run multiple times.
 */
export async function seedDatabase(db: Database, options: SeedOptions) {
  console.log('🌱 Seeding database...');

  const { adminEmail, adminPassword, skipSampleContent = false, siteUrl, siteTitle } = options;

  // 1. Create default site settings
  console.log('Creating site settings...');
  const existingSettings = await db.query.siteSettings.findFirst();
  if (!existingSettings) {
    await db.insert(siteSettings).values({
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
      // New Askane-style hero fields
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
      // Marquee
      marqueeItems: [
        'Java', 'Spring Boot', 'Next.js', 'PostgreSQL', 'GSAP', 'TypeScript',
        'React', 'Tailwind CSS', 'Docker', 'AWS', 'Neon', 'Vercel'
      ],
      siteTitle: siteTitle || 'Portfolio',
      siteDescription: 'Personal portfolio',
      siteUrl: siteUrl || 'https://your-domain.com',
      githubUrl: 'https://github.com/yourusername',
      linkedinUrl: 'https://linkedin.com/in/yourusername',
      twitterUrl: '',
      email: 'you@example.com',
      footerText: 'Built with Next.js, React, and Tailwind CSS',
      footerShowGithub: true,
      footerShowLinkedin: true,
      isPublished: true,
      maintenanceMode: false,
    });
    console.log('✅ Site settings created');
  } else {
    console.log('✅ Site settings already exist');
  }

  // 2. Create admin user
  console.log('Creating admin user...');
  const existingUser = await db.query.users.findFirst({
    where: (users, { eq }) => eq(users.email, adminEmail),
  });

  const passwordHash = await bcrypt.hash(adminPassword, 12);

  if (!existingUser) {
    await db.insert(users).values({
      email: adminEmail,
      name: 'Admin',
      passwordHash,
      role: 'admin',
    });
    console.log('✅ Admin user created');
    console.log(`   Email: ${adminEmail}`);
    console.log(`   Password: ${adminPassword}`);
  } else {
    // Update password in case it changed
    await db.update(users).set({ passwordHash }).where(eq(users.email, adminEmail));
    console.log('✅ Admin user updated with new password');
    console.log(`   Email: ${adminEmail}`);
    console.log(`   Password: ${adminPassword}`);
  }

  if (skipSampleContent) {
    console.log('\n⏭️  Skipping sample content (skipSampleContent=true)');
    return;
  }

  // 3. Create sample projects
  console.log('Creating sample projects...');
  const projectCount = await db.select().from(projects).then(r => r.length);
  if (projectCount === 0) {
    await db.insert(projects).values([
      {
        title: 'Sample Project 1',
        slug: 'sample-project-1',
        description: 'A sample project to demonstrate the portfolio. Replace this with your own projects in the admin panel.',
        shortDescription: 'Sample project description',
        imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800',
        thumbnailUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400',
        techStack: ['Next.js', 'TypeScript', 'Tailwind CSS'],
        liveLink: 'https://example.com',
        githubLink: 'https://github.com/yourusername/sample-project-1',
        demoVideoUrl: '',
        sortOrder: 0,
        isVisible: true,
        isFeatured: true,
        startDate: new Date(),
        endDate: null,
      },
      {
        title: 'Sample Project 2',
        slug: 'sample-project-2',
        description: 'Another sample project. Customize everything from the admin dashboard!',
        shortDescription: 'Another sample project',
        imageUrl: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=800',
        thumbnailUrl: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=400',
        techStack: ['React', 'Node.js', 'PostgreSQL'],
        liveLink: 'https://example.com',
        githubLink: 'https://github.com/yourusername/sample-project-2',
        demoVideoUrl: '',
        sortOrder: 1,
        isVisible: true,
        isFeatured: false,
        startDate: new Date(),
        endDate: null,
      },
    ]);
    console.log('✅ Sample projects created');
  } else {
    console.log('✅ Projects already exist');
  }

  // 4. Create sample experiences
  console.log('Creating sample experiences...');
  const expCount = await db.select().from(experiences).then(r => r.length);
  if (expCount === 0) {
    await db.insert(experiences).values([
      {
        company: 'Your Company',
        role: 'Your Role',
        location: 'Remote',
        description: 'Describe your work experience here. Edit this in the admin panel.',
        achievements: [
          'Achievement 1',
          'Achievement 2',
          'Achievement 3',
        ],
        techStack: ['Technology 1', 'Technology 2', 'Technology 3'],
        startDate: new Date('2023-01-01'),
        endDate: null,
        isCurrent: true,
        sortOrder: 0,
        isVisible: true,
        companyLogoUrl: '',
        companyUrl: '',
      },
    ]);
    console.log('✅ Sample experiences created');
  } else {
    console.log('✅ Experiences already exist');
  }

  // 5. Create sample educations
  console.log('Creating sample educations...');
  const eduCount = await db.select().from(educations).then(r => r.length);
  if (eduCount === 0) {
    await db.insert(educations).values([
      {
        institution: 'Your University',
        degree: 'Your Degree',
        fieldOfStudy: 'Your Field of Study',
        location: 'City, Country',
        description: 'Your academic background. Edit this in the admin panel.',
        achievements: [
          'Honor 1',
          'Honor 2',
        ],
        startDate: new Date('2020-01-01'),
        endDate: new Date('2024-01-01'),
        isCurrent: false,
        sortOrder: 0,
        isVisible: true,
        institutionLogoUrl: '',
        institutionUrl: '',
        grade: 'GPA/Grade',
      },
    ]);
    console.log('✅ Sample educations created');
  } else {
    console.log('✅ Educations already exist');
  }

  // 6. Create sample skills
  console.log('Creating sample skills...');
  const skillCount = await db.select().from(skills).then(r => r.length);
  if (skillCount === 0) {
    await db.insert(skills).values([
      {
        category: 'Frontend',
        skillList: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS'],
        icon: 'Code2',
        color: '#ccff00',
        sortOrder: 0,
        isVisible: true,
      },
      {
        category: 'Backend',
        skillList: ['Node.js', 'PostgreSQL', 'Drizzle ORM'],
        icon: 'Terminal',
        color: '#00ffcc',
        sortOrder: 1,
        isVisible: true,
      },
      {
        category: 'Tools',
        skillList: ['Git', 'VS Code', 'Vercel', 'Docker'],
        icon: 'Wrench',
        color: '#88ff00',
        sortOrder: 2,
        isVisible: true,
      },
    ]);
    console.log('✅ Sample skills created');
  } else {
    console.log('✅ Skills already exist');
  }

  // 7. Create sample achievements
  console.log('Creating sample achievements...');
  const achCount = await db.select().from(achievements).then(r => r.length);
  if (achCount === 0) {
    await db.insert(achievements).values([
      {
        title: 'Sample Certification',
        issuer: 'Certification Authority',
        description: 'A sample certification. Add your real achievements in the admin panel.',
        imageUrl: '',
        credentialUrl: '',
        credentialId: 'CERT-001',
        issueDate: new Date(),
        expiryDate: null,
        sortOrder: 0,
        isVisible: true,
      },
    ]);
    console.log('✅ Sample achievements created');
  } else {
    console.log('✅ Achievements already exist');
  }

  console.log('\n🎉 Database seeding completed successfully!');
}
