/**
 * Design fallbacks — FRONTEND ONLY.
 *
 * These arrays are used purely for presentation when the public API returns no
 * rows (for example a fresh install where the Neon database has not been
 * seeded yet, or a local build with no DATABASE_URL).
 *
 * They never write to, migrate, or shadow the database: the moment the API
 * returns real rows, the database content replaces these values and every
 * `/admin` edit continues to win. No backend route, schema or query reads
 * anything from this file.
 */

export interface FallbackProject {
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

export const fallbackProjects: FallbackProject[] = [
  {
    id: 'fallback-elibrary',
    title: 'E-Library',
    slug: 'elibrary',
    description:
      'A full-stack digital library platform with catalogue search, borrowing workflows and an admin dashboard for managing titles and members.',
    shortDescription: 'Full-stack library platform with catalogue search and borrowing workflows.',
    imageUrl: '/projects/elibrary.png',
    thumbnailUrl: '/projects/elibrary.png',
    techStack: ['Next.js', 'PostgreSQL', 'Drizzle ORM', 'Tailwind'],
    liveLink: null,
    githubLink: null,
    isFeatured: true,
    startDate: '2024-05-01',
    endDate: '2024-11-01',
  },
  {
    id: 'fallback-error-platform',
    title: 'Error Platform',
    slug: 'error-platform',
    description:
      'Centralised error intelligence: ingestion, grouping and triage with real-time dashboards for production incidents.',
    shortDescription: 'Error ingestion, grouping and triage with real-time incident dashboards.',
    imageUrl: '/projects/error-platform.png',
    thumbnailUrl: '/projects/error-platform.png',
    techStack: ['React', 'Node.js', 'TypeScript'],
    liveLink: null,
    githubLink: null,
    isFeatured: true,
    startDate: '2024-02-01',
    endDate: '2024-07-01',
  },
  {
    id: 'fallback-expense-tracker',
    title: 'Expense Tracker',
    slug: 'expense-tracker',
    description:
      'Personal finance dashboard with categorised spending, monthly budgets and visual analytics.',
    shortDescription: 'Personal finance dashboard with budgets and visual analytics.',
    imageUrl: '/projects/expense-tracker.png',
    thumbnailUrl: '/projects/expense-tracker.png',
    techStack: ['Next.js', 'PostgreSQL', 'Charts'],
    liveLink: null,
    githubLink: null,
    isFeatured: false,
    startDate: '2023-09-01',
    endDate: '2024-01-01',
  },
  {
    id: 'fallback-jharkhand-tourism',
    title: 'Jharkhand Tourism',
    slug: 'jharkhand-tourism',
    description:
      'Editorial travel experience for discovering destinations across Jharkhand, built for fast, image-led storytelling.',
    shortDescription: 'Editorial travel experience for discovering destinations.',
    imageUrl: '/projects/jharkhand-tourism.png',
    thumbnailUrl: '/projects/jharkhand-tourism.png',
    techStack: ['React', 'Tailwind', 'GSAP'],
    liveLink: null,
    githubLink: null,
    isFeatured: false,
    startDate: '2023-06-01',
    endDate: '2023-10-01',
  },
  {
    id: 'fallback-portfolio',
    title: 'Portfolio',
    slug: 'portfolio',
    description:
      'This site: a dark-cinematic WebGL portfolio driven by Next.js, React Three Fiber and a fully dynamic admin database.',
    shortDescription: 'Dark-cinematic WebGL portfolio with a fully dynamic CMS.',
    imageUrl: '/projects/portfolio.png',
    thumbnailUrl: '/projects/portfolio.png',
    techStack: ['Next.js', 'Three.js', 'GSAP', 'Tailwind'],
    liveLink: null,
    githubLink: null,
    isFeatured: false,
    startDate: '2024-12-01',
    endDate: null,
  },
];

export interface FallbackSkill {
  id: string;
  category: string;
  skillList: string[];
  icon: string | null;
  color: string | null;
  sortOrder: number;
}

export const fallbackSkills: FallbackSkill[] = [
  {
    id: 'fallback-skill-frontend',
    category: 'Frontend',
    skillList: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'GSAP', 'Three.js'],
    icon: 'Globe',
    color: '#ccff00',
    sortOrder: 0,
  },
  {
    id: 'fallback-skill-backend',
    category: 'Backend',
    skillList: ['Java', 'Spring Boot', 'Node.js', 'REST APIs', 'Auth'],
    icon: 'Terminal',
    color: '#00ffcc',
    sortOrder: 1,
  },
  {
    id: 'fallback-skill-data',
    category: 'Data & Cloud',
    skillList: ['PostgreSQL', 'Neon', 'Drizzle ORM', 'Docker', 'AWS', 'Vercel'],
    icon: 'Database',
    color: '#88ff00',
    sortOrder: 2,
  },
  {
    id: 'fallback-skill-craft',
    category: 'Craft & Tooling',
    skillList: ['Motion Design', 'Accessibility', 'Performance', 'Figma', 'Git'],
    icon: 'Zap',
    color: '#ccff00',
    sortOrder: 3,
  },
];

export interface FallbackExperience {
  id: string;
  company: string;
  role: string;
  location: string | null;
  description: string | null;
  achievements: string[];
  techStack: string[];
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  companyLogoUrl: string | null;
  companyUrl: string | null;
}

export const fallbackExperiences: FallbackExperience[] = [
  {
    id: 'fallback-exp-independent',
    company: 'Independent Practice',
    role: 'Full-Stack Developer',
    location: 'Remote',
    description:
      'Designing and shipping production web applications end to end — interface architecture, API design, database modelling and deployment.',
    achievements: [
      'Built and deployed full-stack products on Next.js, PostgreSQL and serverless infrastructure',
      'Introduced motion and interaction systems that lifted engagement across marketing surfaces',
      'Owned performance budgets, accessibility passes and release workflows',
    ],
    techStack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Drizzle', 'GSAP'],
    startDate: '2023-01-01',
    endDate: null,
    isCurrent: true,
    companyLogoUrl: null,
    companyUrl: null,
  },
  {
    id: 'fallback-exp-oss',
    company: 'Open Source',
    role: 'Contributor',
    location: 'Remote',
    description:
      'Contributing to the tooling around modern React and Java backends, with a focus on developer experience and reliability.',
    achievements: [
      'Shipped fixes and documentation improvements across community repositories',
      'Reviewed pull requests and triaged issues for maintainers',
    ],
    techStack: ['Java', 'Spring Boot', 'React'],
    startDate: '2022-03-01',
    endDate: '2022-12-01',
    isCurrent: false,
    companyLogoUrl: null,
    companyUrl: null,
  },
];

export interface FallbackEducation {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string | null;
  location: string | null;
  description: string | null;
  achievements: string[];
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  institutionLogoUrl: string | null;
  institutionUrl: string | null;
  grade: string | null;
}

export const fallbackEducations: FallbackEducation[] = [
  {
    id: 'fallback-edu-engineering',
    institution: 'Institute of Technology',
    degree: 'B.Tech',
    fieldOfStudy: 'Computer Science & Engineering',
    location: 'India',
    description:
      'Focused on data structures, distributed systems and software engineering practice, with an emphasis on building real products alongside coursework.',
    achievements: ['Coursework in algorithms, databases, operating systems and networks'],
    startDate: '2021-08-01',
    endDate: '2025-06-01',
    isCurrent: false,
    institutionLogoUrl: null,
    institutionUrl: null,
    grade: null,
  },
];

export interface FallbackAchievement {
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

export const fallbackAchievements: FallbackAchievement[] = [
  {
    id: 'fallback-ach-fullstack',
    title: 'Full-Stack Development',
    issuer: 'Professional Certification',
    description: 'End-to-end application development across modern JavaScript and Java stacks.',
    imageUrl: null,
    credentialUrl: null,
    credentialId: null,
    issueDate: '2024-04-01',
    expiryDate: null,
  },
  {
    id: 'fallback-ach-cloud',
    title: 'Cloud Fundamentals',
    issuer: 'Professional Certification',
    description: 'Core cloud architecture, deployment and serverless fundamentals.',
    imageUrl: null,
    credentialUrl: null,
    credentialId: null,
    issueDate: '2024-01-01',
    expiryDate: null,
  },
  {
    id: 'fallback-ach-dsa',
    title: 'Data Structures & Algorithms',
    issuer: 'Competitive Programming',
    description: 'Consistent problem solving across algorithmic challenges and contests.',
    imageUrl: null,
    credentialUrl: null,
    credentialId: null,
    issueDate: '2023-08-01',
    expiryDate: null,
  },
];
