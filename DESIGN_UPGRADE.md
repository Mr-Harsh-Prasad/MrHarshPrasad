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
| `src/components/3d/HeroStage.tsx` | Single performant R3F canvas: stylised **human bust** built from `LatheGeometry` shoulders + sculpted skull/jaw/brow/nose/lips/ears + layered hair, portrait key/rim/fill rig with accent bounce, halo rings, camera parallax, `.glb`-ready mount with human-silhouette fallback. |
| `src/components/3d/SakuraField.tsx` | Instanced 3D cherry-blossom petals (one draw call, feathered sprite alpha = depth-of-field blur): small, sparse, slow drift with independent sway/spin phase per petal. |
| `src/components/ui/SakuraPetals.tsx` | CSS-only petal fallback for browsers/GPUs without WebGL — 9 tiny petals, 29–46 s travel, 4 slightly blurred for depth. |
| `src/components/ui/SectionChoreographer.tsx` | GSAP ScrollTrigger choreography engine giving each section its own distinct motion language (see §7). Re-scans fetched content, skips reduced motion, fully disposed on unmount. |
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
beam, spotlight, bust rim light and petal tint follows `/admin/appearance`.

## 5. Performance & accessibility guards

- One WebGL canvas in the hero (no dual-canvas duplication), `dpr={[1, 1.75]}`,
  `powerPreference: 'high-performance'`, ACES tone mapping, geometries and
  materials disposed on unmount, instanced petals (single draw call).
- All hover physics are CSS-variable writes inside rAF loops — pointer
  movement never re-renders React.
- The hero canvas is `ssr: false`, `pointer-events: none`, with a WebGL probe
  and an SVG human-silhouette fallback.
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

## 7. Round 2 — corrections

**1. Petals, retuned to delicate.** Petal planes shrank to 0.085 × 0.12 world units at
opacity 0.62, count dropped to 26 (14 on compact viewports), fall speed 0.10–0.26,
sway 0.10–0.40 amplitude at 0.16–0.42 rad/s, spin 0.07–0.27, per-petal scale 0.38–1.43.
Each petal carries its own phase/phase offset, so no two share a beat; the sprite alpha
is feathered so distant petals read as depth-of-field blur. The CSS fallback is 9 petals
at 5–10 px over 29–46 s. All motion is frame-rate independent (`delta` driven), so it can
never spike on a slow frame.

**2. Human bust instead of the abstract sculpture.** `Sculpture` is gone (torus-knot,
wireframe shells, shards, orbiting accents all deleted). `HumanBust` is a single
`LatheGeometry` torso (neck opening → shoulder line → chest → plinth taper, z-scaled 0.66
so the chest reads in profile), a sculpted head (skull, jaw, chin, brow ridge, cone nose
with rounded tip, lips, ears), layered matte hair (crown cap + fringe lobes + side/back
mass, so the hairline never reads as a helmet), a graphite plinth with an accent ring, and
a three-light portrait rig (warm key front-right, cool fill left, accent rim behind) plus
interior point lights that lift the silhouette. Idle motion is a 0.07 rad head sway,
breathing chest and 0.01 float — no jerky loops. The `.glb` mount contract is unchanged:
`heroCenterpieceUrl` from `/admin` loads into the same group, and any failure or pending
state falls back to the bust.

**3. Fluid headings + volumetric backlight.** `.fluid-heading` runs a gradient over
`--accent-primary/secondary/tertiary` at 280% width, animated with `fluid-hue`
(20 s alternate), clipped to text. Modifiers `.fluid-heading--alt` (24 s) and
`.fluid-heading--deep` (27 s) keep sections out of phase with each other.
`.heading-godray` adds a blurred radial halo (`::before`, 11/13 s breathe) and ray shafts
(`::after`, repeating conic gradient masked to a soft ellipse, `screen` blend, 26/32 s
sweep); the hero variant is larger and lower-opacity. Sections also carry their own
ambient pool (`#skills::before` … `#contact::before`) and a 14 s `.light-sweep`.

**4. One choreography per section.** `SectionChoreographer` replaces the repeated
framer fade-ups (list variants removed from all five sections; framer kept only for hero
CTA/heading motion):

| Section | Motion language |
| --- | --- |
| Skills | 3D card flock — staggered `y/x/rotateY/scale` from alternating sides, chip cascade, column drift scrub ±6% |
| Experience | Horizontal clip-path wipe + `x/rotateY` entry, scrubbed timeline rail `scaleY`, `back.out` node pops |
| Education | Blur-to-sharp bloom (`blur 16px → 0` with `y/scale`), counter-rotating `rotateY` scrub on desktop |
| Achievements | `rotateX` hinge lift out of the page, alternating vertical drift scrub |
| Contact | "Doors open" — counter-sliding `xPercent` panels with blur-to-sharp |
| Projects | Heading drift + per-card `rotateY/rotateX` parallax scrub (card entrance stays in `ProjectShowcase`) |

Sections opt in with `data-choreo="<name>"`, children with `data-choreo-item`. The engine
scans 260 ms after mount and on DOM mutation (debounced), so client-fetched data animates
too, and a `done` set guarantees each element animates once. Everything is transform/
opacity/filter only, driven by ScrollTrigger on the GSAP ticker (already synced to Lenis),
so it holds 60 fps; below 768 px the scrub moments collapse to single play-once entrances,
and under `prefers-reduced-motion` the engine does not run at all.

Verification for this round: `npx tsc --noEmit` and `npx eslint src` clean (only the
pre-existing warnings in untouched files remain), `next build` compiles in ~15 s before
failing at page-data collection on the missing `DATABASE_URL` in this sandbox, and the dev
server renders the homepage. Still zero changes under `src/app/api/**`, `src/db/**`,
`src/actions/**`, `drizzle/**`, `src/middleware.ts` or `src/app/admin/**`.

## 8. Round 3 — new hero + live cards

The hero was **discarded and rebuilt from zero**; nothing from the previous
layout or its sculpture survives. `CinematicIntro` and `TiltCard3D` were deleted
and the old hero CSS (`.cinematic-hero`, `.hero-atmosphere*`, `.hero-orbit*`,
`.hero-lens-*`, `.hero-ticker*`, `.hero-hud-label`) was removed.

### 8.1 Hero — "SIGNAL / PORTRAIT"

| Piece | What it does |
| --- | --- |
| `src/components/dynamic/EditorialHero.tsx` | New layout: brand + live IST clock top bar, masked-word editorial headline, sub-copy, magnetic CTAs, telemetry HUD with animated level bars, corner brackets, vertical rails with a scroll-progress line, tech ticker. |
| Opening sequence (GSAP, ~2.9 s) | 000→100 counter and a labelled anamorphic flare on a black curtain → three blinds lift with `expo.inOut` → headline words rise out of per-word masks with a 5° settle → bar items, HUD rows and brackets stagger in → the stage blooms through a circular `clip-path`. |
| Scroll exit (scrubbed) | Headline line 1 skews up-left, line 2 down-right, sub-copy and HUD fade, the portrait dives toward the viewer, the monogram watermark sinks. |
| `src/components/3d/HeroStage.tsx` | Rebuilt "scan portrait": ~19 000 surface-sampled particles (9 000 on mobile) that hold as a scatter cloud and then assemble onto a head-and-shoulders form, one draw call, custom GLSL points shader (per-point settle, breathing shimmer, pointer magnet). |
| Scene | Near-black sculptural shell under the points, two cone volumes (volumetric beams), a shader floor with a scrolling grid + radial falloff, 340 drifting dust motes, a scanner sheet that travels up the body, a holographic base ring, portrait key/rim/fill lights in the admin accent colours, and the delicate instanced sakura field. |
| `.glb` mount | Unchanged contract: `heroCenterpieceUrl` from `/admin` → HEAD probe → `useGLTF` → auto-centred and normalised to 2.6 units, gentle rotation; probe/parse failure or an empty URL falls back to the scan portrait. |

### 8.2 Live cards — `src/components/ui/CardPhysics.tsx`

Every card opts in with `data-card="<variant>"`; pointer physics additionally
needs the `card-live` class. Entrances and hover both write the same CSS custom
properties (`--op/--ty/--s/--rx/--ry/--tz/--px/--py`), so GSAP and the pointer
loop never fight over `transform`.

| Section | Variant | Entrance | Hover |
| --- | --- | --- | --- |
| Skills | `tilt` | rotateY −18° / rotateX 10° / 84 px rise / blur 12→0, staggered | 9° pointer tilt, 26 px lift, spotlight, border beam, icon + chip parallax |
| Experience | `wipe` | rotateY 12° / 30 px rise / blur 8→0, staggered | tilt + lift, logo and badge parallax |
| Education | `lift` | 96 px rise / scale .9 / blur 16→0 | tilt + lift, logo/badge parallax |
| Achievements | `flip` | rotateX 34° hinge out of the page / blur 10→0 | tilt + lift, certificate parallax |
| Projects | `project` (wrapper) | 90 px rise / scale .94 / blur 14→0 | existing `SpotlightCard` tilt + glare + ring, now with `--press` and media parallax |
| Contact | `panel` | 56 px rise / scale .97 / blur 12→0 | panel tilt + lift, tile icons shift and brighten |

Details: 3.4 s rotating conic border beam masked to a 1 px ring, `screen`-blended
spotlight under the cursor, `--press` scale on pointer-down, `data-card-hover`
drives the reveal, idle cards are skipped by the rAF loop (no style writes), and
every card is animated once via `ScrollTrigger` (`once: true`). Cards fetched
after mount are picked up by a `MutationObserver`.

Degradation: touch keeps only the fade + rise (3D tilt, blur, beam and glare are
CSS-disabled), and `prefers-reduced-motion` skips the engine entirely — content
is visible immediately.

`SectionChoreographer` was slimmed to section-level work only (heading drift,
experience rail scrub, node pops, skill-chip cascade) because cards now own
their own motion.
