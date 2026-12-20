# Cinematic 3D Experience — Upgrade Notes

A design-only transformation of the portfolio. Backend, database and `/admin`
bindings are untouched — see the verification section at the end.

---

## 1. UI files created

| File | Role |
| --- | --- |
| `src/components/ui/ExperienceShell.tsx` | Client chrome layer: Lenis, theme, cursor, grain, progress rail, nav, reveal engine, title card. Admin routes bypass the cinematic layers. |
| `src/components/ui/FilmGrain.tsx` | Fixed film-grain + scanline + vignette + accent light-leak overlay (`pointer-events-none`). |
| `src/components/ui/CustomCursor.tsx` | Magnetic three-layer cursor (halo → ring → dot), morphs to a disc with a label over links, an aperture over the hero, a precision dot over inputs. Disabled on touch. |
| `src/components/ui/ScrollProgress.tsx` | Top hairline neon progress rail, rAF-driven, zero React re-renders. |
| `src/components/ui/RevealEngine.tsx` | Global GSAP ScrollTrigger pass over `[data-reveal]` (`up`, `left`, `right`, `scale`, `blur`, `rotate`, `clip`, `depth`), re-scans DOM for fetched content. |
| `src/components/ui/SplitText.tsx` | Dependency-free masked split-text reveal (words or chars, 3D rotate + blur, mount or scroll-triggered). |
| `src/components/ui/MagneticGlowButton.tsx` | 3D magnetic CTA: pointer-driven translate + rotateX/Y, rotating conic border beam, specular sheen, tactile press. |
| `src/components/ui/SpotlightCard.tsx` | Reusable 3D tilt + spotlight hover-lens card surface (glass reflection, rim light, Z-lift), static on touch/reduced-motion. |
| `src/components/ui/CinematicIntro.tsx` | Sub-two-second title card with counter + neon load line; once per session, broadcasts `hp:intro-done`. |
| `src/components/3d/HeroStage.tsx` | Single performant R3F canvas: metallic torus-knot sculpture, wireframe shells, orbital rings, metallic shards, dynamic rim lighting, camera parallax, `.glb`-ready mount. |
| `src/components/3d/SakuraField.tsx` | Instanced 3D cherry-blossom petals (one draw call, feathered sprite alpha = depth-of-field blur), drifting through the hero. |
| `src/lib/fallback-content.ts` | **Frontend-only** design fallbacks shown only when the public API returns no rows. Database/admin content always wins. |
| `src/types/global.d.ts` | Typing for the `hp:intro-done` handshake. |

## 2. UI files modified

| File | Change |
| --- | --- |
| `src/app/layout.tsx` | Composes `ExperienceShell`; adds `viewport` theme colour. Server component preserved. |
| `src/app/page.tsx` | Adds `id="main"` for the skip link. Same section order, same dynamic components. |
| `src/app/globals.css` | New "Cinematic 3D Experience" layer (~1 000 lines): film grain, cursor, 3D buttons, spotlight cards, nav capsule, hero atmosphere/lens, beam dividers, ticker, intro, reduced-motion + touch guards. |
| `src/components/ui/SmoothScroll.tsx` | Lenis ⇄ GSAP ticker ⇄ ScrollTrigger sync, anchor interception, refresh on load, reduced-motion fallback, clean teardown. |
| `src/components/ui/EditorialNavbar.tsx` | Shrinking/blurring glass capsule, magnetic links, active-section observer, progress hairline, animated mobile sheet. |
| `src/components/dynamic/EditorialHero.tsx` | Rebuilt hero: blurred atmosphere + razor-sharp circular lens reveal, kinetic split headline, magnetic CTAs, single 3D stage, glass HUD, poetry ticker. All admin hero fields preserved. |
| `src/components/dynamic/ProjectShowcase.tsx` | Projects become spotlight/tilt 3D cards with parallax media, 3D staggered entrance, glass chips, hover arrow; same `/api/public/projects` data and `/projects/[slug]` routes. |
| `src/components/ui/GlowingSeparator.tsx` | Scroll-scrubbed light beam with travelling spark and nodal glow. |
| `src/components/dynamic/{Skills,Experience,Education,Achievements,Contact,Footer}.tsx` | `data-reveal` scroll choreography + graceful fallbacks; same fetch calls, forms and fields. |

## 3. Install command

Nothing needs installing — everything used is already in `package.json`
(`lenis`, `three`, `@react-three/fiber`, `@react-three/drei`, `gsap`,
`@gsap/react`, `framer-motion`, `next@16.1.1`, React 19, Tailwind v4).

```bash
npm install        # only if node_modules is missing
npm run dev        # http://localhost:3000
```

## 4. Design system quick reference

```css
/* Hero lens */
.cinematic-hero        /* --mouse-x / --mouse-y / --lens-radius driven by rAF */
.hero-atmosphere__base /* blurred, desaturated backdrop */
.hero-atmosphere__sharp/* crisp circle reveal via clip-path */

/* Interaction */
.spotlight-card        /* --mx/--my spotlight, --rx/--ry tilt, --lift Z */
.mbtn / .mbtn--primary /* magnetic CTA + rotating border beam */
.magnetic-cursor-root  /* data-state: default | hover | lens | text | hidden */

/* Story beats */
[data-reveal="depth|up|blur|scale|rotate|clip"]
[data-reveal-child]    /* staggered children */
```

Theme accents come from the admin settings and flow through
`--accent-primary`, `--accent-secondary`, `--accent-tertiary`, so every glow,
beam, spotlight, sculpture rim light and petal tint follows `/admin/appearance`.

## 5. Performance & accessibility guards

- One WebGL canvas in the hero (no dual-canvas duplication), `dpr={[1, 1.75]}`,
  `powerPreference: 'high-performance'`, ACES tone mapping, geometries and
  materials disposed on unmount, instanced petals (single draw call).
- All hover physics are CSS-variable writes inside rAF loops — pointer
  movement never re-renders React.
- The hero canvas is `ssr: false`, `pointer-events: none`, with a WebGL probe
  and an SVG sculpture fallback.
- Coarse pointers get static cards, no glare, no lens, softer stage opacity.
- `prefers-reduced-motion` skips the title card, reveals, lens drift, petal
  fall, parallax and all magnetic transforms; content is never left hidden.
- Skip link, focus-visible rings, `aria-label`s on split text, `aria-hidden`
  on decorative layers, 44px touch targets in nav.

## 6. Backend / admin verification

Untouched (no edits, no deletions, no signature changes):

- `src/app/api/**` — every route, including `/api/public/*`, `/api/admin/*`,
  `/api/auth/[...nextauth]`, `/api/settings`.
- `src/actions/index.ts` (server actions), `src/db/**` (Drizzle schema + Neon
  client), `drizzle/**` (migrations), `scripts/**`, `src/middleware.ts`,
  `src/lib/utils.ts`.
- All `/admin/**` pages and their forms/tables.

Admin data still drives: theme colours, fonts, hero copy, hero centerpiece
(`heroCenterpieceUrl` → `.glb` mount), marquee items, site title/brand, and
every dynamic section. `/admin` itself renders outside the cinematic shell
(normal cursor, no grain/petals/rail) while still using `ThemeProvider`.

The only data-shaped file added is `src/lib/fallback-content.ts`, which is read
exclusively by public client components and only when an API returns zero rows.
No query, schema, action or route reads it.
