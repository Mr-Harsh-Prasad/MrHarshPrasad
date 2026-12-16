# Mr Harsh Prasad — Dynamic CMS-Driven Portfolio

A fully dynamic, CMS-driven portfolio built with **Next.js 15 (App Router)**, **PostgreSQL (NeonDB)**, **Drizzle ORM**, **Tailwind CSS**, **Framer Motion**, **GSAP**, **Lenis**, and **NextAuth.js**.

## ✨ Features

### 🎨 Dynamic Theming System
- All colors, fonts, and animations controlled via database
- CSS custom properties updated in real-time from admin dashboard
- Live preview in admin panel

### 🔐 Secure Admin Dashboard (`/admin`)
- NextAuth.js credentials-based authentication
- Single admin email restriction (via `ADMIN_EMAIL` env var)
- Role-based access (admin only)
- Protected routes with middleware

### 📝 Full CRUD Management
| Section | Description |
|---------|-------------|
| **Projects** | Portfolio projects with images, tech stack, links |
| **Experience** | Work history with achievements & tech stack |
| **Education** | Academic background with grades & honors |
| **Skills** | Categorized skills with icons & colors |
| **Achievements** | Certifications & awards with verification |
| **Messages** | Contact form submissions |
| **Appearance** | Global theme, typography, animations, SEO |

### 🎬 Public Portfolio
- Server-side rendered for SEO
- GSAP + Lenis smooth scroll with ScrollTrigger animations
- Framer Motion entrance animations
- Dynamic CSS variables from database
- Responsive design with mobile-first approach
- 3D background effects (Three.js / React Three Fiber)

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- PostgreSQL database (NeonDB recommended)
- npm / pnpm / yarn

### 1. Clone & Install
```bash
git clone <your-repo>
cd portfolio
npm install
```

### 2. Environment Setup
```bash
cp .env.example .env.local
```

Edit `.env.local` with your values:
```env
# Database (NeonDB) - Pooled connection for runtime queries (Vercel serverless)
# Get from: NeonDB Dashboard → Project → Connection Details → Pooled connection
DATABASE_URL="postgresql://user:pass@ep-xxx-pooler.region.aws.neon.tech/dbname?sslmode=require"

# Database (NeonDB) - Direct connection for migrations
# Get from: NeonDB Dashboard → Project → Connection Details → Direct connection
DATABASE_URL_UNPOOLED="postgresql://user:pass@ep-xxx.region.aws.neon.tech/dbname?sslmode=require"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"

# Admin email (ONLY this email can login)
ADMIN_EMAIL="your-email@example.com"

# Optional: Admin password (if not set, uses default 'Admin@123!ChangeMe')
# ADMIN_PASSWORD="your-secure-password"

# Public site URL
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

### 3. Database Setup (One-Command Initialization)
```bash
# Initialize database (runs migrations + seeds default data)
npm run db:init
```

**Or manually:**
```bash
# Generate migrations
npm run db:generate

# Push schema to database (uses DATABASE_URL_UNPOOLED)
npm run db:push

# Seed with sample data
npm run db:seed
```

### 4. Run Development Server
```bash
npm run dev
```

Visit:
- **Portfolio**: http://localhost:3000
- **Admin Login**: http://localhost:3000/admin/login

### 5. First Login
- Email: your `ADMIN_EMAIL`
- Password: `Admin@123!ChangeMe` (from seed, or your `ADMIN_PASSWORD` if set)
- **⚠️ Immediately change password in Admin → Settings!**

### 6. New Neon Database? Zero-Friction Setup!
1. Create a new Neon project
2. Add `DATABASE_URL` (pooled) and `DATABASE_URL_UNPOOLED` (direct) to Vercel/`.env.local`
3. Deploy or run `npm run db:init` locally
4. Visit `/admin/appearance` → Click **"Initialize Database"** for one-click setup

---

## 🌐 GitHub → Vercel + Neon Deployment (Production)

### Prerequisites
- GitHub account
- Vercel account (connect to GitHub)
- NeonDB account (https://neon.tech)

### Step-by-Step Deployment

#### 1. Create NeonDB Project
1. Go to https://neon.tech and create a new project
2. In Neon Dashboard → **Connection Details**, copy:
   - **Pooled connection** → This is your `DATABASE_URL` (for runtime queries)
   - **Direct connection** → This is your `DATABASE_URL_UNPOOLED` (for migrations)
3. Save both connection strings securely

#### 2. Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

#### 3. Import in Vercel
1. Go to https://vercel.com/new
2. Import your GitHub repository
3. **Important**: Do NOT add environment variables yet — deploy first to get the Vercel URL

#### 4. Configure Environment Variables in Vercel
After first deployment, go to **Vercel Dashboard → Your Project → Settings → Environment Variables** and add **ALL** of these for **Production**, **Preview**, AND **Development**:

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | **Pooled** Neon connection (runtime) | `postgresql://user:pass@ep-xxx-pooler.region.aws.neon.tech/db?sslmode=require` |
| `DATABASE_URL_UNPOOLED` | **Direct** Neon connection (migrations) | `postgresql://user:pass@ep-xxx.region.aws.neon.tech/db?sslmode=require` |
| `NEXTAUTH_URL` | Your Vercel deployment URL (no trailing slash) | `https://your-project.vercel.app` |
| `NEXTAUTH_SECRET` | `openssl rand -base64 32` (same for all envs) | `abc123...` |
| `ADMIN_EMAIL` | Only this email can access `/admin` | `you@example.com` |
| `ADMIN_PASSWORD` | Optional: override default seed password | `YourSecurePass123!` |
| `NEXT_PUBLIC_SITE_URL` | Same as `NEXTAUTH_URL` | `https://your-project.vercel.app` |

#### 5. Redeploy
After adding all variables, go to **Deployments** → click "..." on latest → **Redeploy**

#### 6. Initialize Database (Production)
Visit: `https://your-project.vercel.app/admin/appearance`
Click **"Initialize Database"** button for one-click setup (runs migrations + seeds defaults)

#### 7. First Login
- **URL**: `https://your-project.vercel.app/admin/login`
- **Email**: your `ADMIN_EMAIL`
- **Password**: `Admin@123!ChangeMe` (or your `ADMIN_PASSWORD` if set)
- **⚠️ IMMEDIATELY change password in Admin → Settings!**

---

## 🛠 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build (works without DB access) |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:generate` | Generate Drizzle migrations |
| `npm run db:push` | Push schema to DB (uses `DATABASE_URL_UNPOOLED`) |
| `npm run db:migrate` | Run migrations |
| `npm run db:studio` | Open Drizzle Studio |
| `npm run db:seed` | Seed database with sample data |
| `npm run db:init` | **One-command**: migrations + seed (uses both URLs) |

---

## 🗄 Database Connection Strategy

| Operation | Connection Used | Environment Variable |
|-----------|-----------------|---------------------|
| **Runtime queries** (API routes, Server Actions, public pages) | **Pooled** (`-pooler` endpoint) | `DATABASE_URL` |
| **Migrations** (`db:push`, `db:migrate`, `db:init`) | **Direct** (unpooled) | `DATABASE_URL_UNPOOLED` |
| **Seeding** (`db:seed`, `db:init`) | Pooled (after migrations) | `DATABASE_URL` |

**Why?** Vercel serverless functions have connection limits. Pooled connections prevent exhaustion. Direct connections are needed for DDL operations (migrations).

---

## 🎨 Customization

### Theme Colors
Edit in Admin → Appearance → Colors:
- **Primary**: Main accent (buttons, links)
- **Secondary**: Gradients, hover states
- **Tertiary**: Additional accent

### Typography
Admin → Appearance → Typography:
- Body font, Display font, Mono font
- Base font size & scale ratio

### Animations
Admin → Appearance → Animations:
- Default animation type
- Duration & easing function
- Reduced motion support

### Hero Section (Askane-Style)
Admin → Appearance → **Hero** tab:
- Eyebrow badge + pulsing status dot
- Mixed-typography headline (geometric sans + italic serif)
- Centerpiece visual (3D/image/fallback)
- Subcopy value prop + dual CTAs
- Marquee tech strip

---

## 📁 Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── admin/           # Admin API routes (protected)
│   │   │   ├── projects/
│   │   │   ├── experiences/
│   │   │   ├── educations/
│   │   │   ├── skills/
│   │   │   ├── achievements/
│   │   │   ├── messages/
│   │   │   ├── settings/
│   │   │   └── database/    # init/reset endpoints
│   │   ├── auth/            # NextAuth configuration
│   │   ├── public/          # Public API routes (cached)
│   │   └── settings/        # Public settings endpoint
│   ├── admin/               # Admin dashboard pages
│   │   ├── appearance/      # Theme customization + DB init
│   │   ├── projects/
│   │   ├── experience/
│   │   ├── education/
│   │   ├── skills/
│   │   ├── achievements/
│   │   ├── messages/
│   │   ├── settings/
│   │   └── login/
│   ├── page.tsx             # Public portfolio homepage
│   ├── layout.tsx           # Root layout with ThemeProvider
│   └── globals.css          # Global styles & CSS variables
├── components/
│   ├── dynamic/             # Dynamic portfolio sections
│   │   ├── EditorialHero.tsx
│   │   ├── TechMarquee.tsx
│   │   ├── ProjectShowcase.tsx
│   │   ├── Experience.tsx
│   │   ├── Education.tsx
│   │   ├── Skills.tsx
│   │   ├── Achievements.tsx
│   │   ├── Contact.tsx
│   │   └── Footer.tsx
│   ├── ui/                  # Shadcn/UI + custom components
│   ├── 3d/                  # Three.js components
│   └── ThemeProvider.tsx    # Client-side theme sync
├── db/
│   ├── index.ts             # Drizzle client (dual pooled/unpooled)
│   └── schema.ts            # Database schema
├── actions/
│   └── index.ts             # Server Actions (CRUD + cache invalidation)
├── hooks/
│   └── useGsap.ts           # GSAP + ScrollTrigger hooks
├── lib/
│   └── utils.ts             # Utility functions
└── middleware.ts            # Auth protection middleware
```

---

## 🔒 Security Notes

- Only `ADMIN_EMAIL` can authenticate
- Passwords hashed with bcrypt (cost 12)
- JWT sessions (7-day expiry)
- Middleware protects all `/admin/*` routes
- CSRF protection via NextAuth
- `.env*` and `.neon` files gitignored

---

## 📄 License

MIT License — feel free to use for your own portfolio!

---

## 🙏 Credits

- **Next.js** — React framework
- **Drizzle ORM** — Type-safe database
- **Tailwind CSS** — Utility-first styling
- **Framer Motion** — Animations
- **GSAP + Lenis** — Scroll animations
- **NextAuth.js** — Authentication
- **Shadcn/UI** — Component library
- **Lucide React** — Icons
- **Three.js / React Three Fiber** — 3D graphics
- **NeonDB** — Serverless Postgres