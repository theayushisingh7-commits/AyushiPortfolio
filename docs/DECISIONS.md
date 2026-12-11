# Decisions log

Per the spec, DECIDED items are final; any deviation or ambiguous choice is recorded here.

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-11 | Tailwind CSS v4 (via `@tailwindcss/vite`) instead of v3 + PostCSS | Current stable major, simpler Vite integration; spec only requires Tailwind |
| 2026-12-11 | `motion` package (Framer Motion successor) for UI animation | Spec says "Motion (Framer Motion)"; `motion` is its current package name |
| 2026-12-11 | pnpm installed globally via npm (Corepack shim blocked by permissions) | `corepack enable` needs admin rights on this machine |
| 2026-12-11 | FFmpeg portable build downloaded to `ffmpeg/` (gitignored) | No package manager available; used for placeholder generation only |
| 2026-12-11 | Contact form: Web3Forms chosen (spec allows either) | Free tier, no account complexity; key via `VITE_WEB3FORMS_KEY` env var |
| 2026-12-11 | BrowserRouter instead of HashRouter | Spec uses `#about`-style scene hashes; HashRouter would treat them as routes |
| 2026-12-11 | Passport stamp icon for Projects = Mountain (spec said "cactus", not in lucide) | Closest available metaphor for the desert scene |
| 2026-12-11 | Tailwind arbitrary units `[Nu]` avoided; `--u` applied via `calc(var(--u)*N)` | `[Nu]` is not a valid CSS unit |
| 2026-12-11 | Art direction pivot: realistic footage → hand-painted 2D storybook style with fantasy-inflected worlds | Owner request; overrides spec §1.2 "realism over fantasy". Tech stack, palettes and scene structure unchanged — only asset prompts differ. Owner generates images via ChatGPT (free tier). |
