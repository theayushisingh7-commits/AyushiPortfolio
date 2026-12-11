# Train Journey Portfolio

A cinematic scroll portfolio: the visitor is a passenger at a carriage window,
and scrolling travels through seven landscapes — one per portfolio section.

Spec: `Train Journey Portfolio Project Specification and Build Guide.md`.

## Stack

Vite · React 18 · TypeScript (strict) · Tailwind CSS v4 · Zustand · GSAP +
ScrollTrigger · Lenis · OGL (glass shader) · Howler.js · simplex-noise ·
Motion · Vitest · Playwright · pnpm

## Setup

```bash
pnpm install
pnpm placeholders   # needs ffmpeg (see below); generates all demo media
pnpm dev            # http://localhost:5173
```

FFmpeg: the repo scripts look for `ffmpeg` on PATH or `./ffmpeg/bin/ffmpeg(.exe)`.
Download a build from https://github.com/BtbN/FFmpeg-Builds/releases and unzip
into `ffmpeg/` (gitignored).

## Scripts

| Command           | What it does                        |
| ----------------- | ----------------------------------- |
| `pnpm dev`        | Dev server                          |
| `pnpm build`      | Typecheck + production build → dist |
| `pnpm preview`    | Preview the production build        |
| `pnpm test`       | Vitest unit tests                   |
| `pnpm test:e2e`   | Playwright smoke tests              |
| `pnpm lint`       | ESLint                              |
| `pnpm typecheck`  | tsc                                 |
| `pnpm placeholders` | Regenerate all placeholder media  |

## Swapping in real assets

Everything is config-driven. Drop final files into `public/media/` using the
names in spec §9.9 — **no code changes needed**:

- `media/video/<scene>.{webm,mp4}` — 1920×1080, 24fps, 8–12s
- `media/posters/<scene>.webp`
- `media/audio/ambience-<scene>.{ogg,mp3}`, `rail-loop.*`, `whistle/whoosh/brakes/ui-tick.*`
- `media/interior/frame.webp` (2560×1440 alpha), `glass-reflection.webp`, `grain.webp`
- `media/photos/memories/*.webp`
- `public/resume/resume.pdf`

Scene order, palettes, copy, skills, projects, memories: `src/config/`.
FFmpeg recipes for grading/looping/encoding: spec §9.5 and `scripts/`.

## Routes

- `/` — the train journey (desktop only; smaller screens get `/quick`)
- `/quick` — fast, accessible portfolio
- `/#about` … `/#contact` — deep-link into a scene

Debug HUD: press `D` while on the journey.

## Deploy

Cloudflare Pages: build `pnpm build`, output `dist`, Node ≥ 20.
`public/_redirects` and `public/_headers` are already included.
Form key: set `VITE_WEB3FORMS_KEY` at build time.
