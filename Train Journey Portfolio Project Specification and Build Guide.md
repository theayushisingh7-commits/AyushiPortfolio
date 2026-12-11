# Train Journey Portfolio: Project Specification and Build Guide

*Prepared for Devin (SWE agent) · Owner: Ayushi · Version 1.0 · 11 December 2026*

## 0. How to read this document

This is the single source of truth for building the website. Read it fully once, then build stage by stage (Section 8).

**Conventions**

- **DECIDED** means final. Do not change it without a written reason in `docs/DECISIONS.md`.
- **\[OWNER INPUT\]** marks content the owner will supply later (text, photos, links, videos). Build with clearly marked placeholders and never block on them.
- An **asset** is any video, image or audio file. Assets arrive late. Every stage must work with generated placeholders (Section 9.8).

**Working agreements for Devin**

1. Build in the order of Section 8. One pull request per stage. Each PR must meet that stage's acceptance criteria and keep the build green.
2. Everything is config-driven: scenes, copy, projects, assets. No hardcoded copy inside components.
3. TypeScript strict mode, no `any`, ESLint and Prettier, small reusable components.
4. Use free tools, free tiers and open-source libraries only. No paid services, no paid APIs.
5. The performance budgets in Section 10 are requirements, not suggestions.
6. If something is ambiguous, pick the simplest option that matches the vision in Section 1, record it in `docs/DECISIONS.md`, and continue.
7. Keep a README with setup, scripts, and how to swap assets.

## 1. Project overview

### 1.1 Vision

A cinematic, realistic scroll experience. The visitor is a passenger seated at a carriage window. As they scroll, the train travels through seven very different landscapes, and each landscape is one section of the owner's portfolio. The visitor should feel they are physically moving: the world outside is realistic video, the carriage vibrates slightly, rain runs down the glass, the light changes, the sound changes, and scene changes happen inside dark tunnels.

### 1.2 Look and feel rules (DECIDED)

An earlier illustrated concept was rejected as over-saturated and obviously AI-generated. Therefore:

- **Realism over fantasy.** Photographic, documentary look. Not painterly, not cartoon.
- **Restrained color.** Each scene has one dominant light source and a narrow palette (Section 7.2). Never make everything glow.
- **Imperfection is a feature.** Film grain, haze, vignette, slight camera sway, soft reflections on the glass.
- **Quiet UI.** Small, elegant text and objects, so the footage is the hero.
- **Dramatic contrast between scenes** (snow, tropical noon, desert, neon rain), **calm within each scene.**

### 1.3 Owner details \[OWNER INPUT: confirm all\]

- Name: Ayushi (initials AS). Role: Software Developer. Based in: Ghaziabad, India.
- Skill areas: Data Engineering, DSA, SQL, Cloud and AWS, Web Development, Machine Learning.
- Tagline: *Every project is a destination. Every story is a stop along the way.*
- Loves: travel, coding, books, sunsets, collecting postcards.

### 1.4 Goals

- A memorable first impression that makes visitors want to scroll to the end.
- The full portfolio: about, skills, experience, projects, travel memories, contact.
- Smooth on a mid-range laptop (target 60 fps) in current Chrome, Edge, Firefox and Safari on desktop.
- Recruiters can leave the journey at any moment and get a fast, normal portfolio page.

### 1.5 Non-goals

No 3D models or Three.js scenes. No backend, CMS or database. No full journey on phones (a simple fallback page instead). No paid tools. No user accounts.

### 1.6 Success criteria

- First visual (poster image and loader) appears within 2.5 s on broadband.
- The full journey plays end to end, forward and in reverse, without stutter or blank frames.
- Lighthouse desktop Performance at least 85 on the journey and at least 95 on `/quick`.
- All content is reachable by keyboard and screen reader through the `/quick` page.
- Initial download before the visitor clicks Board the Train is under 8 MB. Everything else lazy-loads.

## 2. Experience design

### 2.1 The seven stations (DECIDED order)

| # | Section id | Nav label | Landscape outside the window | Time and light | Mood |
| --- | --- | --- | --- | --- | --- |
| 1 | home | Home | Quiet countryside station, thin mist, the train pulls away | Dawn, blue turning to soft gold | Calm, anticipation |
| 2 | about | About | Snowy mountain pass, pines, frozen lake, a lit cabin | Dusk, cold blue with warm window lights | Quiet, personal |
| 3 | skills | Skills | Tropical coastline, turquoise sea, palms | Bright midday, high contrast | Joyful, open |
| 4 | experience | Experience | Terraced rice fields, farmers, volcano, mist | Early morning, soft diffused green | Fresh, grounded |
| 5 | projects | Projects | Desert, red rocks, drifting dust | Golden hour, low orange sun | Bold, dramatic |
| 6 | memories | Memories | Rainy neon city, wet streets | Night, cyan and magenta | Nostalgic, moody |
| 7 | contact | Contact | Small quiet station, platform lamps, drizzle | Late night, warm lamps | Arrival, warmth |

### 2.2 Scroll mechanics (DECIDED)

- The whole experience lives in **one fixed, full-viewport stage**. The page itself is a tall empty scroll container that only provides scroll distance.
- Default scroll length: each scene 300vh, each transition 100vh. Total about 2,700vh (7 x 300 + 6 x 100). Values come from config.
- Smooth scrolling with **Lenis**. **GSAP ScrollTrigger** maps scroll progress to a master timeline. Everything must be reversible: scrolling up plays all animations backwards correctly.
- Each scene has three phases: **enter** (first 15% of its scroll), **dwell** (15% to 85%, main content and interactions), **exit** (last 15%, content fades out and the train feels like it speeds up).
- **Speed feel:** the background video is a looping clip. Its `playbackRate` equals `baseRate` times a function of scroll velocity, clamped between 0.5 and 2.0 and eased. Idle scroll slowly settles to 0.5. Fast scroll speeds it up. Home starts at 0.3 (the train is just departing). Contact eases down to 0.2 at the very end (the train is arriving).
- Keep the browser scrollbar (thin, styled). Keyboard scrolling (arrows, PageUp, PageDown, Space, Home, End) must work.

### 2.3 Layer stack, bottom to top (DECIDED)

| Layer | Content | Implementation |
| --- | --- | --- |
| L0 | Background video | Two stacked `<video>` elements for seamless looping (Section 6.1) |
| L1 | Atmosphere: per-scene color tint and haze gradients | CSS, blend modes |
| L2 | Particles: dust, snow, rain, pollen, sun glints | Canvas 2D |
| L3 | Window glass: raindrops, frost, fog, reflection | WebGL fragment shader (OGL) |
| L4 | Carriage interior frame: window frame, wall, curtain edge, table, lamp. Transparent window area | WebP with alpha, parallax |
| L5 | Scene content: text, cards, postcards, tickets, photos | React and HTML |
| L6 | Global UI: nav, passport progress, sound toggle, skip button | React and HTML |
| L7 | Film grain and vignette | Pointer-events none, always on top of the scene |
| L8 | Overlays: loader, tunnel transition, modals | React and HTML |

Content (L5) sits above the glass so droplets never hurt text legibility.

### 2.4 Camera feel (DECIDED)

- **Sway:** simplex-noise-driven translate (about 3 px) and rotate (about 0.12 degrees) applied to the group L0 to L3. Amplitude grows slightly with scroll velocity.
- **Mouse parallax:** L0 moves 4 px, L4 moves 12 px, L5 moves 3 px against the mouse. Disabled under reduced motion.
- **Rail-joint vibration (polish):** a 1 to 2 px quick jitter on L4 on a loose rhythm of about 1.4 beats per second, strongest when the train is faster.

### 2.5 Tunnel transition (DECIDED)

Every scene change happens inside a tunnel. This hides the video cut and makes the change dramatic. The transition is the 100vh scroll segment between two scenes, and its progress maps to this timeline (so scrubbing backwards reverses it):

| Progress | What happens |
| --- | --- |
| 0% to 15% | Current scene content fades out. Ambience ducks. Whoosh begins. |
| 15% to 45% | Darkness overlay rises from 0 to 1. Rhythmic light strips sweep past at about 4 Hz. If `tunnel.mp4` exists, it fades in on top. |
| 50% | **Peak darkness: swap everything.** Next video becomes visible, particles, glass, tint and ambience switch to the next scene's config. |
| 50% to 85% | Darkness fades out. A brief bright tunnel-exit bloom (white overlay 0 to 0.35 to 0). |
| 85% to 100% | New scene's enter phase starts. Content fades in. |

Requirements: the next scene's video must be loaded and playing (muted, hidden) before progress passes 30% of the segment. **A procedural fallback (darkness plus moving light strips, CSS or canvas) must exist so the transition works with no tunnel video.**

**Fast travel (nav click):** do not scroll through the intermediate scenes. Play a compressed 1,400 ms tunnel sequence (same look, playbackRate 2.0 during it). At peak darkness, jump the scroll position to the target scene's start and swap state. Update the URL hash (`#about`, `#skills`, etc.). On load with a hash, start directly at that scene.

### 2.6 Entry flow (DECIDED)

1. **Loader styled as a boarding pass** with a real progress bar made as a ticket stub. It preloads fonts, the interior frame, the Home poster, the Home video and the Home audio.
2. Two buttons: **Board the Train** (this click starts audio, which browsers require) and **Skip the journey** (goes to `/quick`).
3. After Board the Train, the loader dissolves while a soft station whistle plays and the Home scene begins.
4. While the visitor is in a scene's dwell phase, preload the next scene's video and audio in the background.

## 3. Scene-by-scene specification

All copy below is **placeholder** unless stated. Real copy lives in `src/config/content.ts` \[OWNER INPUT\]. Color values are in Section 7.2.

### Scene 1: Home (dawn station)

- **Footage:** dawn at a quiet countryside platform, thin mist, a lantern, steam drifting. The train begins moving.
- **Content (left, vertically centered):** small caps tagline `WELCOME ABOARD`; large name `[YOUR NAME]`; subtitle `[Role], explorer of ideas and places`; one line `Every project is a destination. Every story is a stop along the way.`; hint `Scroll to start the journey`. Buttons: `Begin the journey` (scrolls down) and `Quick view`.
- **Object:** a **boarding pass** card (bottom right) with PASSENGER, FROM: HOME, TO: EVERYWHERE, SEAT: 01A and a small barcode. Cream paper texture, slightly tilted, soft shadow.
- **Behavior:** playbackRate eases from 0.3 to 1.0 over the first 40% of the scene so the train visibly accelerates. Title slides up and fades during the exit phase.
- **Particles:** a few slow dust motes in the light.
- **Audio:** station ambience, a distant whistle at start, the rail rhythm fades in as scrolling begins.

### Scene 2: About (snow pass at dusk)

- **Footage:** snowy mountain pass, dark pines, frozen lake, a cabin with one warm window.
- **Content:** heading `About Me`, subtitle `A quiet stop to say hello`. A **postcard** object on the interior table (right): front shows the message, a stamp and the postmark `[CITY] to EVERYWHERE`. Click flips it to the back with BASED IN, LOVES, CURRENTLY. Three small frosted fact badges: `[X] countries visited`, `[X] years of experience`, `Coffee and cocoa powered`.
- **Particles:** light snowfall. **Glass:** very light frost in the corners, a few slow droplets.
- **Audio:** low wind, muffled rail rhythm.

### Scene 3: Skills (tropical coast at midday)

- **Footage:** train along a tropical shoreline, turquoise sea, palms flicking past, bright sun.
- **Content:** heading `Skills`, subtitle `The things I picked up along the way`. Six **skill tags** (Data Engineering, DSA, SQL, Cloud and AWS, Web Development, Machine Learning) styled as frosted-glass luggage tags anchored at fixed positions on the window. They appear one after another as scroll progresses through dwell. Hover or click expands a tag to show: short description, years, number of projects, tools list, and a thin progress bar. Only one tag is expanded at a time.
- **Particles:** subtle sun glints. **Glass:** none.
- **Audio:** sea waves, birds, warm wind, brighter rail rhythm.

### Scene 4: Experience (rice terraces at morning)

- **Footage:** misty rice terraces, farmers in the distance, volcanic hills, soft light.
- **Content:** heading `Experience`. Each job or milestone is a **station board** card. During dwell, scroll progress selects the active station (cards slide in from the right and pass to the left, previous ones shrink into small chips along the bottom as a timeline). Each card: role, company, dates, 3 bullets, tech chips. Minimum 3 items \[OWNER INPUT\].
- **Particles:** slow floating pollen plus two drifting mist gradient layers. **Glass:** light condensation.
- **Audio:** birds, insects, gentle breeze, slower rail rhythm.

### Scene 5: Projects (desert at golden hour)

- **Footage:** desert, red rock formations, dust, low orange sun.
- **Content:** heading `Projects`. Each project is a **ticket-shaped card** with notched edges (title, one-line summary, 3 tech chips, ticket number). 3 to 6 projects \[OWNER INPUT\]. Hover tilts the card slightly. Click opens a **Journey Log modal** with long description, role, outcome, tech chips, screenshots (optional), and links (GitHub, live demo). Optional filter chips: All, Data, Web, ML.
- **Effects:** a low sun **lens flare** overlay (CSS gradients) that drifts with the sway. Optional later: heat shimmer (displacement shader on the lower third of the video).
- **Particles:** drifting dust. **Glass:** none.
- **Audio:** dry wind, rails, occasional metal creak.

### Scene 6: Memories (rainy neon city at night)

- **Footage:** train through a rainy neon city, blurred cyan and magenta signs, wet streets.
- **Content:** heading `Memories`, subtitle `Places that stayed with me`. **Polaroid** cards (8 to 12 real travel photos \[OWNER INPUT\]) pinned across the lower part of the window frame, each with place, date and a caption. Click opens a **lightbox** with the photo large plus a short story. Left and right arrow keys navigate.
- **Effects:** heaviest raindrop shader intensity. Flickering cyan and magenta color wash (radial gradients, screen blend, 4 to 8 s random flicker).
- **Audio:** rain on glass, muffled city hum, slow rail rhythm.

### Scene 7: Contact (night station arrival)

- **Footage:** the train slows into a small quiet station, warm lamps, drizzle, steam.
- **Content:** heading `Let's plan the next journey together`. A **postcard form** (name, email, message, button `Send a postcard`) sent through Web3Forms or Formspree free tier (Section 4). Social links as round **passport stamps** (GitHub, LinkedIn, Email, \[others\]). A `Download resume` button (static PDF). At the very end: `Thanks for riding.` and a `Ride again` button that smooth-scrolls to the top.
- **Behavior:** playbackRate eases to 0.2 and the video holds on its last stable frame at 100% scroll. Window slightly dims.
- **Particles:** light drizzle. **Glass:** medium droplets, slow.
- **Audio:** brakes hiss, doors settle, quiet lamp hum.

## 4. Tech stack (DECIDED)

| Area | Choice | Why |
| --- | --- | --- |
| Build tool | **Vite** (latest stable) | Fast, simple, static output. No server rendering needed. |
| Language | **TypeScript** (strict) | Safer code for a complex animation engine. |
| UI | **React 18** | Component model for scenes and UI objects. |
| Routing | **React Router** | Two routes only: `/` (journey) and `/quick` (plain portfolio). |
| State | **Zustand** | Tiny global store for scene index, progress, audio, loader. |
| Styling | **Tailwind CSS** plus CSS variables | Design tokens per scene as CSS variables. |
| Scroll | **Lenis** plus **GSAP ScrollTrigger** | Smooth scroll and a reversible timeline. GSAP is free for commercial use under its standard license (Devin: confirm on gsap.com/licensing). |
| UI animation | **Motion** (Framer Motion) | Cards, modals, hover effects. |
| Audio | **Howler.js** | Crossfades, looping, mobile-safe unlock. |
| Glass shader | **OGL** (tiny WebGL library) | Raindrops without the weight of Three.js. |
| Noise | **simplex-noise** | Natural camera sway. |
| Fonts | **@fontsource** packages: Fraunces, DM Sans, Space Mono, Caveat | Self-hosted, no layout shifts, no Google requests. |
| Icons | **lucide-react** | Consistent line icons. |
| Contact form | **Web3Forms** (free) or **Formspree** (free tier) | No backend required. Pick one, key in env var. |
| Tests | **Vitest** and **Playwright** (smoke tests) | Unit tests for the engine math, smoke tests for routes. |
| Tooling | pnpm, Node 20 LTS or newer, ESLint, Prettier | Standard. |
| Media processing | **FFmpeg** command-line scripts | Compress, loop, strip audio, make posters (Section 9). |
| Hosting | **Cloudflare Pages** (free) | Static hosting, global CDN, no bandwidth cap on the free plan. Netlify or Vercel are acceptable fallbacks but have lower free bandwidth. Verify current free limits before launch. |
| Source control | **GitHub** | Free. Commit only final compressed assets. Raw sources stay in a gitignored `assets-src/`. |

**Rejected alternatives (do not revisit):**

- *Three.js 3D scenes:* heavy, and it does not give the photographic realism the owner wants.
- *Next.js:* server rendering is not needed for a client-side experience. Static OG meta tags in `index.html` are enough.
- *Scroll-scrubbed video as the main mechanism:* seeking a video per scroll tick is janky unless every frame is a keyframe, which makes files huge. We use looping video with speed mapping instead. Scrubbing is only an optional later experiment for tunnel clips (Stage 10).

## 5. Architecture

### 5.1 Folder structure

```
train-portfolio/
  docs/            DECISIONS.md, ASSETS.md
  scripts/         make-placeholders.sh, encode-video.sh, make-loop.sh, poster.sh
  assets-src/      raw generated media (gitignored)
  public/
    media/video/       <scene>.webm, <scene>.mp4, tunnel-1.mp4 ...
    media/posters/     <scene>.webp
    media/audio/       <name>.ogg, <name>.mp3
    media/interior/    frame.webp (alpha), glass-reflection.webp, grain.webp
    media/photos/      memories/*.webp
    resume/            resume.pdf
  src/
    main.tsx, App.tsx
    routes/        Journey.tsx, Quick.tsx, MobileGate.tsx
    config/        scenes.config.ts, content.ts, tokens.ts
    state/         useJourneyStore.ts
    engine/        ScrollEngine.ts, SceneController.ts, TransitionController.ts, sway.ts, preload.ts
    layers/        VideoStage.tsx, Atmosphere.tsx, ParticlesCanvas.tsx,
                   GlassShader.tsx, CarriageFrame.tsx, GrainVignette.tsx
    scenes/        Home.tsx, About.tsx, Skills.tsx, Experience.tsx,
                   Projects.tsx, Memories.tsx, Contact.tsx
    ui/            Nav.tsx, PassportTracker.tsx, SoundToggle.tsx, SkipButton.tsx,
                   BoardingPass.tsx, Postcard.tsx, Ticket.tsx, Polaroid.tsx,
                   Modal.tsx, Loader.tsx
    audio/         AudioManager.ts
    hooks/         useReducedMotion.ts, useIsDesktop.ts
    styles/        globals.css
```

### 5.2 Scene config schema

All scene behavior comes from `scenes.config.ts`. Adding or changing a scene must need no engine changes.

```ts
type SceneId = 'home' | 'about' | 'skills' | 'experience' | 'projects' | 'memories' | 'contact';
type ParticleType = 'none' | 'dust' | 'snow' | 'rain' | 'pollen' | 'glints' | 'drizzle';

interface SceneConfig {
  id: SceneId;
  navLabel: string;
  scrollLengthVh: number;          // default 300
  video: {
    webm: string; mp4: string; poster: string;
    baseRate: number;              // default 1
    startRate?: number;            // Home: 0.3
    endRate?: number;              // Contact: 0.2
    loopCrossfadeSec: number;      // default 1
  };
  grade: { tint: string; tintOpacity: number; blend: 'multiply' | 'overlay' | 'soft-light' | 'screen'; haze: number; vignette: number };
  particles: { type: ParticleType; intensity: number };   // intensity 0 to 1
  glass: { droplets: number; frost: number; fog: number }; // each 0 to 1
  audio: { ambience: string; volume: number };
  transitionOut?: { clip?: string; durationMs?: number };
}
```

### 5.3 Content schema

All copy and data live in `content.ts` with these types (all fields required unless marked optional):

```ts
interface Profile { name: string; initials: string; role: string; city: string; tagline: string; email: string;
  socials: { label: string; url: string }[]; resumeUrl: string; countriesVisited: number; yearsExperience: number }
interface Skill { name: string; icon: string; description: string; years: number; projects: number; tools: string[] }
interface ExperienceItem { role: string; company: string; start: string; end: string; bullets: string[]; tech: string[] }
interface Project { id: string; title: string; summary: string; description: string; role: string; outcome: string;
  tech: string[]; category: 'Data' | 'Web' | 'ML' | 'Other'; links: { label: string; url: string }[]; images?: string[] }
interface Memory { id: string; place: string; date: string; caption: string; story: string; photo: string }
```

The `/quick` page and the journey scenes read from the same content, so content is edited in one place.

### 5.4 Global state (`useJourneyStore`)

`phase` ('loading' | 'ready' | 'scene' | 'transition' | 'fast-travel'), `sceneIndex`, `sceneProgress` (0 to 1), `globalProgress` (0 to 1), `scrollVelocity`, `audioEnabled`, `assetsReady` per scene, `reducedMotion`, `isDesktop`. Layers subscribe to this store. Do not pass scroll values through React props at 60 fps: write them to refs or the store with transient subscriptions, and update the DOM and canvas imperatively inside `requestAnimationFrame`.

## 6. Key implementations

### 6.1 Seamless looping video (`VideoStage`)

- Each scene owns **two stacked `<video>` elements** (A and B) with the same source: `muted`, `playsInline`, `preload='auto'`, `object-fit: cover`, no controls, `aria-hidden`.
- A plays. When A reaches `duration - loopCrossfadeSec`, start B from 0 and crossfade opacity A to B over `loopCrossfadeSec`. Then swap roles. Use `requestVideoFrameCallback` where available, otherwise `requestAnimationFrame`. Both videos always share the same `playbackRate`.
- If a clip was already made loop-ready with FFmpeg (Section 9.5), set `loopCrossfadeSec = 0` and use the native `loop` attribute on one element.
- Source order: `<source>` WebM first, then MP4 (H.264). Safari needs the MP4.
- At most **two scenes' videos exist at once** (current and next). After a transition finishes, dispose the old scene's videos (`pause()`, remove `src`, call `load()`).
- If a video fails or autoplay is blocked (for example low-power mode), show the scene's poster with a slow CSS zoom (Ken Burns, 1.00 to 1.06 over 30 s) so the page never shows a blank frame.

### 6.2 Scroll engine (`ScrollEngine`)

- Create one Lenis instance (`lerp` about 0.08) driven by `gsap.ticker`. Register ScrollTrigger and update it from Lenis.
- Compute segments from `scenes.config.ts`: for scene i, a scene segment of `scrollLengthVh`, followed by a transition segment of 100vh (none after the last scene). A pure function `getSegmentAt(scrollY)` returns `{ type: 'scene' | 'transition', index, progress }`. **Unit-test this function** (Vitest), including boundaries and resize.
- Each frame, write `sceneProgress`, `globalProgress` and a smoothed `scrollVelocity` to the store. Scene components read progress with a hook (`useSceneProgress`) that subscribes outside React rendering and drives GSAP timelines with `timeline.progress(p)`.
- **Speed mapping:** `rate = baseRate * lerp(0.5, 2.0, clamp(abs(velocity) / 60, 0, 1))`, smoothed with a time constant of about 0.4 s. Apply the scene's `startRate` and `endRate` ramps on top (Home and Contact).
- On window resize, recompute segment heights and call `ScrollTrigger.refresh()`.

### 6.3 Particles (`ParticlesCanvas`)

- One full-screen 2D canvas. Device pixel ratio capped at 1.5. Pooled particle arrays, maximum 400 particles.
- Types: **dust** (soft 1 to 3 px circles, slow drift), **snow** (1 to 4 px, bigger ones fall faster for parallax, slight wind angle), **rain** (long thin diagonal streaks, angle follows train speed), **pollen** (slow rising sine-wave drift), **glints** (small flickering 4-point sparkles near the top right), **drizzle** (rain at about 30% density, shorter streaks).
- Scale intensity to 0 at 50% of a transition and back up, so types crossfade inside the tunnel.
- **Adaptive quality:** if the average frame time stays above 20 ms for 2 seconds, drop to a lower quality level (fewer particles, lower DPR). Pause when the tab is hidden.

### 6.4 Window glass (`GlassShader`)

- OGL full-screen triangle with a fragment shader. Uniforms: `uTime`, `uResolution`, `uDroplets`, `uFrost`, `uFog`, `uWind` (all 0 to 1 except time and resolution).
- **v1 (required):** an overlay-only shader. It draws droplets (soft highlight ring, darker center edge), slow streaks running down the glass, edge frost, and a drifting fog layer that is partly wiped clean. It does not sample the video. Render at DPR 1, every second frame (30 fps is enough). Transparent canvas on top of L2.
- **v2 (optional, Stage 10):** refraction of the video through large droplets by uploading the video as a texture. Only for Memories and Contact, only on high quality level.
- Write your own implementation. The well-known 'Heartfelt' rain-on-glass shader by Martijn Steinrucken is a technique reference only, do not copy its code.
- If WebGL is unavailable, hide the layer. Never crash.

### 6.5 Carriage frame (`CarriageFrame`) and layout units

- `frame.webp` is 2560 x 1440 with a transparent window aperture, covering the viewport (`object-fit: cover`). If it is missing, render a **CSS-drawn placeholder frame**: dark wood border via inset box-shadow, rounded aperture, a faint glass reflection gradient.
- **Layout units:** design all scene content on a 1920 x 1080 reference grid. Define `--u: min(1vw, 1.7778vh)` and size and position content in multiples of `--u`, so the layout keeps its proportions at any window shape. Minimum supported window: 1024 x 640.
- Add `glass-reflection.webp` (soft diagonal highlights) above L3 with `mix-blend-mode: screen` at 8 to 15% opacity.

### 6.6 Audio (`AudioManager`)

- A singleton wrapping Howler. Channels: **rail** (looping train rhythm, rate 0.8 to 1.3 and volume 0.2 to 0.6 following scroll velocity), **ambience** (one loop per scene, 1.5 s crossfade), **fx** (whistle, whoosh, brakes, UI ticks, 0.2 to 0.4 volume).
- Master volume 0.6. Audio never starts before the Board the Train click. The sound toggle fades in or out over 300 ms and remembers the choice in `localStorage` (the site is a normal website, so this is fine). Pause everything when the tab is hidden.
- Target file sizes: loops of 20 to 40 s, OGG about 96 kbps (MP3 fallback), under 600 KB each, loop points must be clean.
- A missing audio file must be logged and skipped, never block the journey.

### 6.7 Film grain and vignette (`GrainVignette`)

- Grain: a tiled 256 px noise WebP, `mix-blend-mode: overlay`, opacity 0.06 to 0.10, stepped animation of the background position at about 12 steps per second (CSS `steps()`).
- Vignette: radial gradient from transparent at 55% to about `rgba(0,0,0,0.45)` at the corners. Strength comes from the scene's `grade.vignette`.

### 6.8 Preloading and slow connections (`preload.ts`)

- Priority queue: (1) Home poster, frame, fonts, Home video and audio (blocking, drives the loader). (2) The next scene's poster, video and audio when the current scene enters dwell. (3) Remaining scene posters when idle.
- If `navigator.connection.saveData` is true or the effective type is 2g or 3g, show a small banner before the loader: 'Slow connection detected. Switch to quick view?' with a clear button. Never force a redirect.

### 6.9 Quick page (`/quick`)

- A normal, fast, semantic portfolio: header, main, one `section` per station with an id, one `h1`, ordered headings. Same content source as the journey.
- Uses scene **poster images** as static section backgrounds (no video, no WebGL). Light CSS fades only. Passes WCAG AA contrast.
- A button `Take the journey instead` is visible on desktop only.
- Static SEO tags in `index.html`: title, description, Open Graph and Twitter tags, a social preview image, and JSON-LD `Person`.
- This page is also the no-JavaScript-heavy fallback for slow connections and for reduced-motion users who choose it.

### 6.10 Mobile gate (`MobileGate`)

- On load at `/`, if `matchMedia('(min-width: 1024px) and (pointer: fine)')` is false, render the Quick page with a dismissible banner: 'The full train journey is made for desktop. This is the quick version.'
- Decide only on load, never swap mid-session. The Quick page must be fully responsive (360 px and up) and touch friendly.

### 6.11 Accessibility and reduced motion

- Under `prefers-reduced-motion`: no sway, no parallax, no particles, no shader. Videos are replaced by posters with a simple crossfade between scenes, tunnel transition becomes a short fade, and audio stays off until the visitor turns it on.
- Inactive scenes' content is `inert` and `aria-hidden`. Visible focus rings everywhere. Modals trap focus, close on Esc, and return focus to the trigger. Decorative videos and canvases are `aria-hidden`.
- Text over footage always sits on a soft scrim (a gradient of about 35% black behind the text block) and meets 4.5:1 contrast.

## 7. Design system

### 7.1 Typography (DECIDED)

| Role | Font | Use |
| --- | --- | --- |
| Display | **Fraunces** (variable, weights 400 to 600) | Names and section titles, warm cream |
| Body and UI | **DM Sans** (300, 400, 500) | Paragraphs, buttons, nav |
| Tickets, stamps, labels | **Space Mono** | Boarding pass, ticket numbers, tags |
| Handwriting | **Caveat** | Postcard text, small notes. Use sparingly. |

Sizes (use `clamp`): H1 `clamp(3.5rem, 9vw, 8rem)`, H2 `clamp(2.5rem, 6vw, 5rem)`, body `1rem to 1.125rem` with line-height 1.6, small labels `0.75rem`, uppercase, letter-spacing `0.28em`. Headings use tight letter-spacing (-0.01em). Max line length for paragraphs: 60 characters.

### 7.2 Scene palettes (restrained, DECIDED)

These are the **grading targets** for footage and the accents for UI. Do not add extra saturated colors.

| Scene | Shadow | Mid | Light | Accent | Text |
| --- | --- | --- | --- | --- | --- |
| Home (dawn) | `#0F1A2B` | `#4A5E78` | `#D9B77E` | `#E58F65` | `#F3ECDD` |
| About (snow dusk) | `#0B1220` | `#3C516B` | `#A9BCD3` | `#E8A24A` | `#EEF2F7` |
| Skills (tropical) | `#0B3B44` | `#1FA3AD` | `#F6EBD0` | `#F2994A` | `#FFF8EA` |
| Experience (rice) | `#14261C` | `#5E8C4A` | `#CFE0CF` | `#C9D77A` | `#F4F7EE` |
| Projects (desert) | `#2A140F` | `#A5502D` | `#D9A066` | `#F2A541` | `#FFF1DE` |
| Memories (neon rain) | `#07080F` | `#121A2B` | `#2FD6E6` | `#E0359E` | `#E9F1FF` |
| Contact (night station) | `#0A0C12` | `#2B3B52` | `#F0B866` | `#F0B866` | `#F3E8D2` |

Global tokens: paper `#EFE3CC`, ink `#3B2A2A`, glass fill `rgba(255,255,255,0.08)` with `backdrop-filter: blur(14px)`, glass border `rgba(255,255,255,0.18)`, radius 14 to 20 px. The active scene sets CSS variables (`--c-shadow`, `--c-mid`, `--c-light`, `--c-accent`, `--c-text`) on the stage, and they transition at peak darkness.

### 7.3 UI components

- **Nav:** a slim frosted bar at the top: initials stamp (left), seven items, Resume outline button, sound toggle. Active item has a short accent underline. Hidden while a modal is open. Compact under 1280 px wide.
- **Passport tracker:** seven small circular stamp outlines at the bottom left. Visited stamps fill with a small line icon (sun, snowflake, palm, leaf, cactus, umbrella, lamp). The current one has a soft accent ring. Clicking a stamp fast-travels.
- **Primary button:** pill, solid accent color, dark text, subtle shadow, no gradient glow. **Secondary button:** pill, 1 px cream outline, transparent.
- **Paper objects** (boarding pass, postcard, tickets): paper texture, tiny rotation (1 to 3 degrees), soft realistic shadow, Space Mono or Caveat text in ink color.
- **Glass objects** (tags, badges, stamps): glass tokens above.
- **Buttons and cards** enter with 400 to 600 ms ease-out (`cubic-bezier(0.22, 1, 0.36, 1)`). No bounce, no overshoot. Cinematic means slow and smooth.

## 8. Build stages

Stages 1 to 8 must work with generated placeholder media. Real assets are integrated in Stage 9 (the owner produces assets in parallel following Section 9).

### Stage 0: Repository and tooling

**Tasks:** create the repo with Vite, React, TypeScript strict, Tailwind, ESLint, Prettier, Vitest, Playwright, pnpm. Add the folder structure from 5.1, `docs/DECISIONS.md`, and `scripts/make-placeholders.sh` (Section 9.8). Configure CI (GitHub Actions: install, lint, typecheck, test, build). **Acceptance:** `pnpm dev`, `pnpm build`, `pnpm test` all pass. Placeholder media generated by one command.

### Stage 1: Engine core

**Tasks:** `scenes.config.ts` with all seven scenes, Zustand store, Lenis plus ScrollTrigger, `getSegmentAt` with unit tests, `VideoStage` with dual-element looping, speed mapping, and a debug HUD (toggle with the D key) showing segment, progress, velocity and playbackRate. **Acceptance:** scrolling through 2,700vh switches between scene and transition segments correctly forward and backward. Placeholder videos loop with no visible gap. Playback speed visibly changes with scroll speed.

### Stage 2: Carriage and camera feel

**Tasks:** `CarriageFrame` (real image or CSS placeholder), sway, mouse parallax, rail-joint jitter, `GrainVignette`, layout units, atmosphere tint per scene. **Acceptance:** the scene feels like it is inside a vibrating carriage. 60 fps on a mid-range laptop. All camera effects switch off under reduced motion.

### Stage 3: Tunnel transitions, navigation, passport tracker

**Tasks:** `TransitionController` with the exact timeline from 2.5 (procedural tunnel plus optional clip), fast travel with URL hash, `Nav`, `PassportTracker`, deep links, browser back and forward. **Acceptance:** all six transitions run forward and backward without a visible video cut. Nav clicks fast-travel in about 1.4 s. Loading `/#projects` starts at Projects.

### Stage 4: Entry gate and audio

**Tasks:** boarding-pass `Loader` with real progress, `preload.ts`, `AudioManager` with rail, ambience and fx channels, `SoundToggle`, slow-connection banner, `SkipButton` to `/quick`. **Acceptance:** no audio before the click. Ambience crossfades at each tunnel. Mute persists across reloads. A missing audio file does not break anything.

### Stage 5: Scenes 1 to 3 (Home, About, Skills)

**Tasks:** implement the three scenes exactly per Section 3 with placeholder copy from `content.ts`. Components: `BoardingPass`, `Postcard` (flip), skill tags with expand behavior. **Acceptance:** content is driven by scroll progress, reversible, never overlaps the nav or tracker, and meets the contrast rule.

### Stage 6: Scenes 4 to 7 (Experience, Projects, Memories, Contact)

**Tasks:** station boards with scroll-selected active item, ticket cards with tilt and the Journey Log modal, polaroids with lightbox and arrow-key navigation, contact form with success and error states (Web3Forms or Formspree key from an environment variable), passport-stamp socials, resume download, Ride again button. **Acceptance:** all content paths work with mouse and keyboard. The form shows validation errors and a success message and does not lose input on failure. Modals trap focus and close with Esc.

### Stage 7: Particles and glass

**Tasks:** `ParticlesCanvas` with all six types and adaptive quality, `GlassShader` v1, per-scene intensities from config, crossfade inside tunnels. **Acceptance:** each scene shows its particle type and glass state. Frame time stays under 16.7 ms median on the reference laptop. If WebGL is unavailable, the page still works.

### Stage 8: Quick page, mobile gate, accessibility

**Tasks:** `/quick` page, `MobileGate`, reduced-motion mode, `inert` handling for inactive scenes, focus management, SEO tags and social image, favicon. **Acceptance:** Lighthouse on `/quick` at least 95 for Performance, Accessibility, Best Practices and SEO. The whole site is usable with keyboard only. Phones get the Quick page with the banner.

### Stage 9: Real assets and grading

**Tasks:** drop final videos, posters, audio, frame and photos into `public/media` using the names in Section 9.9. Tune each scene's `grade`, `particles`, `glass` and audio values against the real footage. Verify loop points, orientation (scenery always moving right to left) and brightness consistency between scenes. Re-check text contrast per scene. **Acceptance:** every scene matches the palette and mood table. Initial download under 8 MB. Total media under 45 MB. No watermark visible anywhere.

### Stage 10: QA, deployment and optional polish

**Tasks:** cross-browser pass (Chrome, Edge, Firefox, Safari desktop), long-session memory check (scroll the full journey 5 times, memory must not grow), deploy to Cloudflare Pages with a custom domain if the owner has one, add Cloudflare Web Analytics (free, no cookies) if the owner agrees. Optional polish, in this order: heat shimmer in Projects, shader refraction (glass v2), scrubbed tunnel clips, subtle camera focus pulls. **Acceptance:** the checklist in Section 10.3 passes.

## 9. Asset production guide (free tools only)

This section is mainly for the owner, and Devin uses it for file names, formats and scripts. **Devin does not generate creative assets.** Devin builds with placeholders (9.8) and integrates the final files (Stage 9).

### 9.1 Read this first: free tiers change

- Free plans, daily credits, watermarks and licensing terms of AI tools change often. The offers below are the **last known** ones at the time of writing. **Verify each site's current free plan and terms before spending time on it.**
- **Licensing:** many free tiers restrict commercial use or add watermarks. A portfolio that helps get jobs can count as commercial use. For each clip, read the platform's terms and record the platform, date and plan in `docs/ASSETS.md`. If a clip's terms do not allow use, replace it with stock footage or a clip from an open-weights model.
- **Strategy:** open accounts on 3 or 4 platforms and spend each one's daily free credits across several days. Generate 3 to 6 variations per scene and keep the best. Expect to discard about half.
- **Mix sources:** realism is the priority. Where AI footage looks fake, use real stock footage for that scene (9.4).

### 9.2 Free AI video platforms

| Platform | Use it for | Free offer (last known, verify) | Watch out for |
| --- | --- | --- | --- |
| **Kling AI** (klingai.com) | Image-to-video, strong realism and camera motion | Daily free credits, short clips | Watermark on free exports, queue times |
| **Hailuo AI** (hailuoai.video) | Image-to-video, natural motion | Free credits on signup and daily check-in | Watermark, limited clip length |
| **Dreamina** (dreamina.capcut.com) | Image-to-video, good for landscapes | Daily free credits | Terms for commercial use |
| **Luma Dream Machine** (lumalabs.ai) | Image-to-video, smooth camera moves | Limited free generations per month | Watermark, low monthly limit |
| **PixVerse** (pixverse.ai) | Quick variations | Daily free credits | Lower realism, watermark |
| **Vidu** (vidu.com) | Image-to-video | Free monthly credits | Limits change often |
| **Runway** (runwayml.com) | A few high-quality hero clips (for example tunnel) | Small one-time credit pack | Runs out fast |
| **Google video tools** (Gemini app, Google Flow, AI Studio) | High realism if available on a free account | Varies by country and plan | Availability and limits vary, check first |
| **Wan and LTX-Video** (open-weights models) | Watermark-free clips | Free to run on Hugging Face Spaces or Google Colab free GPU, subject to quotas | Slower, needs patience, lower resolution |

The owner is in India, so check that each service is available in the region and that signup does not require a paid plan.

### 9.3 Free AI image platforms (keyframes, interior frame, posters)

- **ChatGPT** free image generation (limited per day), **Google Gemini / AI Studio** image generation, **Microsoft Designer / Bing Image Creator**, **Leonardo.ai** (daily free tokens), **Ideogram** (daily free generations), **Adobe Firefly** (limited free credits).
- For real travel photos in the Memories scene, use **the owner's own photos**. Never use AI images as the owner's memories.

### 9.4 Free stock footage, audio and tools

- **Stock video (fallback or primary for realism):** Pexels Videos, Pixabay Videos, Mixkit, Coverr. Check each license page. Prefer clips with no visible people, faces, brands or text.
- **Search keywords by scene:** Home: 'train station dawn mist', 'railway platform sunrise'. About: 'train snow mountains', 'winter railway pine forest'. Skills: 'tropical coast train', 'railway beach palm trees'. Experience: 'rice terraces morning mist', 'rice field drone sunrise'. Projects: 'desert railway sunset', 'red rock desert dust'. Memories: 'rainy city night neon', 'train night city lights'. Contact: 'small train station night rain', 'platform lamps night'. Tunnel: 'train tunnel window', 'railway tunnel lights'.
- **Audio:** Freesound (filter by CC0 license), Pixabay Sound Effects, Mixkit Sound Effects, YouTube Audio Library. If a source needs attribution, add it to a Credits section in the footer of `/quick` and to `docs/ASSETS.md`.
- **Free tools:** **FFmpeg** (all video and audio processing), **DaVinci Resolve** (free version, color grading and stabilizing), **HandBrake** (backup encoder), **Photopea** (free browser image editor, for keying and cleaning), **GIMP**, **Audacity** (cutting clean audio loops), **Squoosh** (image compression), **Upscayl** (free image upscaler), **Flowframes** (free frame interpolation for smoother 24 fps clips).

### 9.5 FFmpeg recipes (`scripts/`)

Run these in a terminal with FFmpeg installed. Replace file names as needed.

**Encode MP4 (H.264) and WebM (VP9), 1080p, 24 fps, no audio:**

```
ffmpeg -i in.mp4 -vf 'scale=1920:1080:flags=lanczos,fps=24' -c:v libx264 -preset slow -crf 26 -profile:v high -pix_fmt yuv420p -movflags +faststart -an out.mp4
ffmpeg -i in.mp4 -vf 'scale=1920:1080:flags=lanczos,fps=24' -c:v libvpx-vp9 -crf 34 -b:v 0 -row-mt 1 -an out.webm
```

**Crop a watermark** (crop about 3% from each edge, then scale back up; adjust numbers to the watermark's position):

```
ffmpeg -i in.mp4 -vf 'crop=iw*0.94:ih*0.94:iw*0.03:ih*0.03,scale=1920:1080:flags=lanczos' -an out.mp4
```

**Flip horizontally** (use when scenery moves left to right, because all scenes must move right to left):

```
ffmpeg -i in.mp4 -vf hflip -an out.mp4
```

**Make a seamless loop** (the last second blends into the first second). Set `D` to the clip duration in whole seconds, for example 9:

```
D=9
ffmpeg -i in.mp4 -filter_complex "[0:v]split=3[a][b][c];[a]trim=start=0:end=1,setpts=PTS-STARTPTS[head];[b]trim=start=$((D-1)):end=$D,setpts=PTS-STARTPTS[tail];[c]trim=start=1:end=$((D-1)),setpts=PTS-STARTPTS[body];[tail][head]xfade=transition=fade:duration=1:offset=0[blend];[blend][body]concat=n=2:v=1:a=0[v]" -map '[v]' -an loop.mp4
```

The result is `D - 1` seconds long and loops with no visible jump. For loop-ready clips set `loopCrossfadeSec: 0` in the scene config.

**Poster image and audio:**

```
ffmpeg -i in.mp4 -ss 1 -frames:v 1 -vf scale=1920:1080 -c:v libwebp -quality 80 poster.webp
ffmpeg -i in.wav -c:a libvorbis -q:a 3 out.ogg
ffmpeg -i in.wav -c:a libmp3lame -b:a 96k out.mp3
```

**Key out the window of the interior frame** (the generated image has a pure green window, see prompt in 9.7):

```
ffmpeg -i frame-green.png -vf 'colorkey=0x00FF00:0.30:0.10' -c:v libwebp -lossless 0 -quality 85 frame.webp
```

If edges look green, use Photopea instead: magic wand the green area, delete, export WebP with transparency.

### 9.6 Production workflow for each scene

1. **Keyframe:** generate a still with the photographic prompt (9.7). Pick the most realistic, least colorful result.
2. **Animate:** use image-to-video with the motion prompt. Generate 3 to 6 variations of 5 to 10 seconds.
3. **Reject** any clip with warped objects, text or logos, faces, sudden camera turns, zooms, flicker or cartoonish colors.
4. **Extend if short:** use the last frame of the best clip as the start image for another generation, then join the clips (FFmpeg `concat`). Aim for 8 to 12 seconds before looping.
5. **Fix direction:** scenery must move right to left in every clip. Flip with `hflip` if not.
6. **Remove watermark** by cropping (9.5) or choose a watermark-free source.
7. **Grade:** in DaVinci Resolve, lower saturation slightly, add contrast, match the palette in Section 7.2, and keep the brightness of every scene within a similar range except the intentional contrast (Skills is brightest, Memories and Contact are darkest). Do not bake in grain or vignette, the site adds them.
8. **Loop and encode** (9.5), make the poster, and name files using 9.9.
9. **Log it** in `docs/ASSETS.md`: scene, platform, plan, prompt, date, license note.

Rain droplets, frost, fog, snow overlay and sway are added in code, so ask the AI for **clean footage without glass, window frames or raindrops on the lens.**

### 9.7 Prompts

Use photography language. Avoid words like vibrant, magical, glowing, epic, stunning and fantasy, because they push models toward the over-saturated look.

**Keyframe prompt template (still image):**

```
Photograph, 35mm lens, Kodak Portra 400 film look, natural light, subtle haze, fine film grain, muted realistic colors. Shot from the side window of a moving train looking sideways at the passing landscape: [SCENE]. No train interior, no window frame, no glass, no people, no text, no logos. 16:9.
```

**Motion prompt template (image-to-video):**

```
Camera fixed to the side of a moving train, looking out sideways. The landscape slides steadily from right to left. Nearby objects pass quickly with motion blur, distant hills move slowly (parallax). Very subtle handheld vibration. No cuts, no zoom, no camera rotation, no people, no text. Photorealistic, documentary realism, natural film grain. 8 seconds.
```

**\[SCENE\] fills:**

- **Home:** blue-hour turning to first golden light at a small empty countryside railway platform, thin mist over the tracks and fields, a single lit lantern, a wet wooden bench, a distant tree line.
- **About:** snowy mountain pass at dusk, dark pine forest, a frozen lake, a distant cabin with one warm lit window, light snowfall, muted blue-grey tones.
- **Skills:** tropical coastline at midday seen from a railway line, turquoise sea on one side, palm trees close to the track, bright sun sparkling on the water, light humid haze.
- **Experience:** early morning terraced green rice fields in Southeast Asia, low mist, farmers in conical hats far away, volcanic hills, soft diffused sunlight.
- **Projects:** desert at golden hour seen from a railway line, red rock formations, long shadows, a low orange sun, light drifting dust.
- **Memories:** rainy night in a large city seen from an elevated railway, blurred cyan and magenta neon signs, wet reflective streets, shallow depth of field.
- **Contact:** small quiet railway station at night, warm platform lamps, light drizzle, drifting steam, an empty bench, calm atmosphere. For this scene add to the motion prompt: 'the train gradually slows down'.
- **Tunnel (3 variations, 4 to 6 s):** inside a railway tunnel seen from the train window, rhythmic passing wall lamps, deep darkness, a faint light ahead.

**Interior frame prompt (image):**

```
Photograph looking straight at the window of a vintage passenger train carriage, dark wood paneling, brass fittings, a small wooden table in front of the window with a closed leather journal, a teacup on a saucer and a small brass table lamp, a heavy curtain edge on the left, dim cabin lighting. The entire window glass area is flat pure green (#00FF00). Symmetrical composition, 16:9, realistic, no people, no text.
```

The site tints the frame per scene with a CSS overlay so the cabin light matches the scene outside (cooler in the snow, warmer in the desert). Keep the generated frame fairly neutral and dark.

### 9.8 Placeholder generation (Devin, Stage 0)

`scripts/make-placeholders.sh` must create everything needed to run all stages with no real assets. It needs only FFmpeg and creates, for each of the seven scene ids:

- An 8 second 1280 x 720 MP4 and WebM with visible motion so speed mapping is testable, tinted per scene. Example for one scene:

```
ffmpeg -y -f lavfi -i 'testsrc2=s=1280x720:r=24:d=8' -vf 'hue=h=40:s=0.5,noise=alls=10:allf=t' -c:v libx264 -pix_fmt yuv420p -crf 30 -an public/media/video/home.mp4
```

- A poster WebP per scene (first frame), 3 placeholder tunnel clips (dark noise with moving bars), and placeholder audio: `ffmpeg -y -f lavfi -i 'anoisesrc=d=20:c=pink:a=0.05' -c:a libvorbis public/media/audio/ambience-home.ogg`, plus equivalent short files for the rail loop and the fx sounds.
- No `frame.webp` is created. The CSS fallback frame (6.5) is used until the real one arrives.
- Placeholder memory photos (solid color 1600 x 1067 WebP with the caption written on them).

Placeholder files are gitignored or clearly marked, and replacing them with real files must need **no code changes**.

### 9.9 Asset manifest (exact names and specs)

| Asset | File names in `public/media/...` | Spec | Count |
| --- | --- | --- | --- |
| Scene videos | `video/<id>.webm`, `video/<id>.mp4` | 1920x1080, 24 fps, 8 to 12 s loop-ready, no audio. MP4 up to 4 MB, WebM up to 3 MB | 7 scenes (ids: home, about, skills, experience, projects, memories, contact) |
| Tunnel clips | `video/tunnel-1.mp4` to `tunnel-3.mp4` | 1920x1080, 4 to 6 s, up to 2 MB, optional | 3 |
| Posters | `posters/<id>.webp` | 1920x1080, up to 150 KB | 7 |
| Interior frame | `interior/frame.webp` | 2560x1440 with alpha window, up to 400 KB | 1 |
| Glass reflection | `interior/glass-reflection.webp` | 1920x1080, up to 80 KB | 1 |
| Grain | `interior/grain.webp` | 256x256 tileable noise | 1 |
| Rail loop | `audio/rail-loop.ogg` and `.mp3` | 20 to 40 s clean loop, up to 600 KB | 1 |
| Ambience | `audio/ambience-<id>.ogg` and `.mp3` | 20 to 40 s clean loop, up to 600 KB | 7 |
| Effects | `audio/whistle.ogg`, `whoosh.ogg`, `brakes.ogg`, `ui-tick.ogg` (and mp3) | up to 150 KB each | 4 |
| Memory photos | `photos/memories/<id>.webp` | 1600 px long edge, up to 250 KB | 8 to 12 |
| Resume | `/resume/resume.pdf` (outside media) | PDF | 1 |

## 10. Performance, QA and deployment

### 10.1 Budgets (requirements)

- Initial download before Board the Train: under 8 MB. Initial JavaScript under 350 KB gzipped. Lazy-load anything not needed for Home (modals, lightbox, form code).
- Largest Contentful Paint under 2.5 s, Cumulative Layout Shift under 0.1.
- Total media under 45 MB. No single video over 4 MB (MP4).
- 60 fps target and never below 45 fps on a mid-range laptop (integrated graphics, 8 GB RAM) at 1080p.
- Memory must not grow across five full journeys (dispose old videos and canvases).

### 10.2 Browser support

Current and previous major versions of Chrome, Edge and Firefox on desktop, and Safari 16 or newer on macOS. Anything else gets the Quick page.

### 10.3 QA checklist (Stage 10 acceptance)

- [ ] Forward and reverse scrolling through the whole journey shows no blank frame, no flash, no stuck state.
- [ ] Fast scrolling, nav fast travel, hash links and browser back and forward all behave.
- [ ] Resizing the window mid-journey keeps layout and scroll position correct.
- [ ] Every scene meets text contrast, nothing overlaps the nav, tracker or buttons at 1366x768, 1440x900 and 1920x1080.
- [ ] Audio starts only after the click, crossfades correctly, mute persists, tab switching pauses and resumes it.
- [ ] Reduced-motion mode is fully functional and calm.
- [ ] Keyboard-only navigation works across journey and Quick page. Screen reader reads the Quick page in order.
- [ ] A missing video, audio file or image never breaks the page.
- [ ] Contact form works end to end (valid, invalid, offline, server error).
- [ ] Lighthouse scores meet Section 1.6. No console errors.
- [ ] Five full journeys in a row show no memory growth.
- [ ] Credits for every third-party asset are present.

### 10.4 Deployment (Cloudflare Pages, free)

- Connect the GitHub repo. Build command `pnpm build`, output directory `dist`, Node 20 or newer.
- Add `public/_redirects` with `/* /index.html 200` for single-page routing.
- Add `public/_headers` so `/media/*` is cached for a year with `Cache-Control: public, max-age=31536000, immutable`. Version file names (for example `home.v2.mp4`) whenever a file changes. Keep HTML and JSON uncached. Add basic security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`).
- Videos must be served with HTTP range support (default on Cloudflare) so seeking and looping are smooth.
- Secrets (form key) go in environment variables, never in the repo. A public form access key is acceptable, but still configure it by environment variable.
- Optional: custom domain, and Cloudflare Web Analytics (free, no cookies).

## 11. Inputs needed from the owner \[OWNER INPUT\]

| Item | Used in | Status |
| --- | --- | --- |
| Full name, role, city, one-line bio, tagline | Home, About, Quick | To confirm |
| Social links and email, resume PDF | Contact, nav | To provide |
| Countries visited, years of experience | About fact badges | To provide |
| Six skills with description, years, project count, tools | Skills | To provide |
| Experience items (role, company, dates, 3 bullets, tech) | Experience | To provide |
| 3 to 6 projects (summary, description, role, outcome, tech, links, screenshots) | Projects | To provide |
| 8 to 12 travel photos with place, date, caption, short story | Memories | To provide |
| Scene videos, tunnel clips, audio, interior frame | All scenes | Produced following Section 9 |
| Contact form service account and key (Web3Forms or Formspree) | Contact | To create |
| Domain name (optional) and GitHub account | Deployment | To decide |

## 12. Glossary

- **Scene:** one of the seven stations and its scroll segment.
- **Transition:** the 100vh segment between two scenes, played as a tunnel.
- **Dwell:** the middle 70% of a scene where content is fully visible and interactive.
- **Stage:** one of the build stages in Section 8 (not to be confused with the fixed viewport `stage` element).
- **Poster:** a still image of a video's first good frame, shown before the video loads and as fallback.
- **Fast travel:** jumping to another scene from the nav through a short tunnel sequence.
