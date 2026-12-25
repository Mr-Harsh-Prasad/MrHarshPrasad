/**
 * Single source of truth for every piece of portfolio content.
 * All facts come from Harsh's own previous portfolio versions, résumé and public links.
 */

export const profile = {
  name: "Harsh Prasad",
  firstName: "Harsh",
  lastName: "Prasad",
  role: "Creative Developer & CS Undergraduate",
  tagline:
    "CS undergrad, creative developer and 1st Dan black belt — building interfaces where logic meets art.",
  location: "Ghaziabad, India",
  coords: "28.67° N · 77.43° E",
  email: "mrharshprasad@outlook.com",
  resume: "/resume.pdf",
  github: "https://github.com/Mr-Harsh-Prasad",
  linkedin: "https://www.linkedin.com/in/mrharshprasad",
  instagram: "https://www.instagram.com/mr_harshprasad",
  threads: "https://www.threads.com/@mr_harshprasad",
  quote: "Discipline today, freedom tomorrow.",
} as const;

export const roles = [
  "Creative Developer",
  "Problem Solver",
  "Martial Artist",
  "CS Undergraduate",
] as const;

export const navLinks = [
  { id: "about", label: "About", index: "01" },
  { id: "skills", label: "Arsenal", index: "02" },
  { id: "work", label: "Work", index: "03" },
  { id: "journey", label: "Journey", index: "04" },
  { id: "contact", label: "Contact", index: "05" },
] as const;

export interface Project {
  id: string;
  index: string;
  title: string;
  shortTitle: string;
  category: string;
  description: string;
  tech: string[];
  image: string;
  imageAlt: string;
  live?: string;
  github?: string;
}

export const projects: Project[] = [
  {
    id: "error-platform",
    index: "01",
    title: "Error — Anti-Cheat Coding Platform",
    shortTitle: "Error",
    category: "Platform · Security",
    description:
      "An anti-cheat coding platform built to keep online contests fair. It watches for tab switching, tracks suspicious activity and restricts flagged actions — all inside a secure, Judge0-powered coding environment.",
    tech: ["Next.js", "JavaScript", "Supabase", "Judge0 API"],
    image: "/projects/error-platform.webp",
    imageAlt: "Error 1.0 — The Initial Crash, a dark coding contest landing page",
    github: "https://github.com/Mr-Harsh-Prasad",
  },
  {
    id: "tkd-ai-coach",
    index: "02",
    title: "TKD AI Coach",
    shortTitle: "TKD AI Coach",
    category: "AI · Computer Vision",
    description:
      "An AI-based Taekwondo coach that reads your moves through computer vision. It analyses posture and technique in real time, gives instant corrections, and personalises training from your performance history.",
    tech: ["Python", "Computer Vision", "MediaPipe", "OpenCV", "AI / ML"],
    image: "/projects/tkd-ai-coach.webp",
    imageAlt: "Abstract pose-estimation skeleton on a crimson background with TKD AI Coach lettering",
    github: "https://github.com/Mr-Harsh-Prasad",
  },
  {
    id: "expense-tracker",
    index: "03",
    title: "Money Analyzer — Expense Tracker",
    shortTitle: "Money Analyzer",
    category: "Full-Stack · Finance",
    description:
      "A full-stack expense management app with user authentication, day-to-day expense tracking and clear data visualisations that turn spending habits into insight.",
    tech: ["Django", "Python", "JavaScript", "Chart.js", "HTML", "CSS"],
    image: "/projects/expense-tracker.webp",
    imageAlt: "ExpenseEase login screen with a soft pastel gradient",
    live: "https://money-analyzer.vercel.app",
    github: "https://github.com/Mr-Harsh-Prasad/Money-Analyzer",
  },
  {
    id: "elibrary",
    index: "04",
    title: "Student E-Digital Library",
    shortTitle: "E-Digital Library",
    category: "Web App · Education",
    description:
      "A digital library where students can find and read academic PDF resources in one calm place, complete with simple content management for keeping the shelves up to date.",
    tech: ["HTML", "CSS", "JavaScript"],
    image: "/projects/elibrary.webp",
    imageAlt: "Purple digital library interface with book categories and PDF covers",
    github: "https://github.com/Mr-Harsh-Prasad",
  },
  {
    id: "jharkhand-tourism",
    index: "05",
    title: "Jharkhand Tourism Website",
    shortTitle: "Jharkhand Tourism",
    category: "Web · Storytelling",
    description:
      "A responsive website that showcases the tourist destinations of Jharkhand — waterfalls, forests and cultural landmarks — through a modern interface with interactive touches.",
    tech: ["HTML", "CSS", "JavaScript"],
    image: "/projects/jharkhand-tourism.webp",
    imageAlt: "Jharkhand tourism website with a waterfall hero and destination cards",
    github: "https://github.com/Mr-Harsh-Prasad",
  },
  {
    id: "portfolio",
    index: "06",
    title: "Personal Portfolio",
    shortTitle: "Portfolio",
    category: "Experimental · Frontend",
    description:
      "The site you're on now: a cinematic, ink-and-sakura portfolio built to make motion mean something. Handwritten signature, living typography and generative petals.",
    tech: ["Next.js", "TypeScript", "Canvas 2D", "Lenis", "Tailwind CSS"],
    image: "/projects/portfolio.webp",
    imageAlt: "Earlier version of Harsh's personal portfolio with neon typography",
    live: "https://mrharshprasad-portfolio.vercel.app",
    github: "https://github.com/Mr-Harsh-Prasad/MrHarshPrasad",
  },
];

export const skillGroups = [
  {
    index: "01",
    title: "Languages",
    note: "The words I think in",
    items: ["C", "Python", "JavaScript", "TypeScript", "Java", "HTML", "CSS", "SQL"],
  },
  {
    index: "02",
    title: "Frameworks",
    note: "The structures I build with",
    items: ["React", "Next.js", "Node.js", "Django", "Tailwind CSS", "GSAP", "Three.js"],
  },
  {
    index: "03",
    title: "Intelligence & Tools",
    note: "The sharp edges",
    items: ["MediaPipe", "OpenCV", "Supabase", "Unity", "Judge0 API", "Git", "GitHub"],
  },
] as const;

export const services = [
  { title: "Web Development", copy: "Fast, responsive, full-stack products from database to pixel." },
  { title: "Cyber Security", copy: "Thinking like an attacker to build things that hold up." },
  { title: "UI / UX Design", copy: "Interfaces with clear hierarchy, character and motion." },
  { title: "Problem Solving", copy: "Breaking hard problems into calm, shippable steps." },
] as const;

export const stats = [
  { value: "1st", label: "Dan Black Belt" },
  { value: "06", label: "Shipped Projects" },
  { value: "03", label: "Certification Programs" },
  { value: "2024", label: "B.Tech CSE — IMS" },
] as const;

export interface TimelineEntry {
  year: string;
  kind: string;
  title: string;
  org: string;
  period: string;
  points: string[];
  links?: { label: string; href: string }[];
}

export const timeline: TimelineEntry[] = [
  {
    year: "2026",
    kind: "Continuous Learning",
    title: "AI in Cyber Security",
    org: "EDU Skills",
    period: "2026",
    points: [
      "Machine learning and deep learning for threat detection and incident response.",
      "Cloud, endpoint security, ethical AI and the future of intelligent cyber defence.",
    ],
  },
  {
    year: "2026",
    kind: "Internship Program",
    title: "AR / VR Development with Unity",
    org: "EDU Skills",
    period: "2026",
    points: [
      "Hands-on engineering of Augmented and Virtual Reality spatial-computing applications with the Unity engine.",
    ],
    links: [
      {
        label: "View certificate",
        href: "https://www.linkedin.com/posts/mrharshprasad_ar-vr-unity-activity-7437848146652766208-ipfL",
      },
    ],
  },
  {
    year: "2025",
    kind: "Leadership",
    title: "Vice President",
    org: "GFG Student Chapter · Ghaziabad",
    period: "Sept 2025 — Present",
    points: [
      "Leading the GFG Student Chapter — chapter operations, events and member engagement.",
      "Coordinating with GeeksforGeeks and college administration.",
      "Mentoring juniors and driving technical community growth.",
    ],
  },
  {
    year: "2025",
    kind: "Internship Program",
    title: "Web Exploit Hunting & Bug Bounty",
    org: "EDU Skills",
    period: "2025",
    points: [
      "Web security concepts, vulnerability assessment and participation in bug-bounty programs.",
    ],
    links: [
      {
        label: "View certificate",
        href: "https://www.linkedin.com/posts/mrharshprasad_cybersecurity-bugbounty-websecurity-activity-7409989219709976577-C92n",
      },
    ],
  },
  {
    year: "2024",
    kind: "Education",
    title: "B.Tech — Computer Science Engineering",
    org: "IMS Engineering College, Ghaziabad",
    period: "Sept 2024 — Present",
    points: [
      "Pursuing Computer Science Engineering with a focus on building real products.",
      "Active member of the GeeksforGeeks Student Chapter.",
      "Regular at hackathons, coding contests and technical workshops.",
    ],
  },
];

export const milestones = [
  {
    tag: "Martial Arts",
    headline: "1st Dan",
    sub: "Black Belt · Taekwondo · 태권도",
    description:
      "Earned through years of rigorous training — the clearest proof that consistency, discipline and resilience compound.",
    tags: ["Discipline", "Consistency", "Resilience"],
  },
  {
    tag: "Hackathon",
    headline: "Winner",
    sub: "Gemini Buildathon · Major League Hacking",
    description:
      "Built and shipped a competitive project under pressure at the Gemini Buildathon, turning an idea into a working product in a single sprint.",
    tags: ["Innovation", "Problem Solving", "Hackathon"],
  },
] as const;

export const socials = [
  { label: "GitHub", handle: "@Mr-Harsh-Prasad", href: profile.github },
  { label: "LinkedIn", handle: "/in/mrharshprasad", href: profile.linkedin },
  { label: "Instagram", handle: "@mr_harshprasad", href: profile.instagram },
  { label: "Threads", handle: "@mr_harshprasad", href: profile.threads },
] as const;

export const marqueeWords = [
  "Creative Developer",
  "Problem Solver",
  "Martial Artist",
  "CS Undergraduate",
] as const;
