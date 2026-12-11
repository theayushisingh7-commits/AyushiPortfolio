# Asset prompts — ChatGPT image generation (2D storybook style)

## How to use this file

- Generate images in **ChatGPT** (free). Paste ONE prompt at a time.
- Always use **16:9** when ChatGPT asks for aspect ratio (it may ask "square / landscape / portrait" — pick landscape).
- If ChatGPT doesn't offer aspect ratio, that's fine — I'll crop/resize to 16:9 later.
- Save each image with the exact file name listed.
- ChatGPT free tier limits how many images you can make per day — do 2–3 per session over a couple of days if needed.
- If an image comes out too cartoony or too dark, regenerate with the tweaks noted under each prompt.

## THE STYLE ANCHOR (paste this at the start of EVERY prompt)

Every prompt below already contains it. Do not remove it — it's what keeps all 7 images looking like one world:

> *Hand-painted 2D illustration in a cinematic storybook style, soft painterly textures with visible brush strokes, layered atmospheric depth like a film matte painting, muted desaturated color palette, gentle film grain, dramatic but soft lighting, no text, no watermark, no people, no logos, wide 16:9 landscape composition.*

## STEP 1 — Seven scene keyframes

### 1. `home.png` — Dawn station

```
Hand-painted 2D illustration in a cinematic storybook style, soft painterly
textures with visible brush strokes, layered atmospheric depth like a film
matte painting, muted desaturated color palette, gentle film grain, dramatic
but soft lighting, no text, no watermark, no people, no logos, wide 16:9
landscape composition.

Scene: a small countryside railway station at blue-hour dawn turning into
first golden light. Thin mist drifts over empty tracks and fields. A single
warm lantern glows on a wooden platform post. A lone bench sits beside the
tracks. A distant tree line fades into haze. The mood is calm and full of
anticipation — the train is about to leave.

Palette: deep navy shadows, slate blue mids, warm amber-gold light accents.
```

### 2. `about.png` — Snow pass at dusk

```
Hand-painted 2D illustration in a cinematic storybook style, soft painterly
textures with visible brush strokes, layered atmospheric depth like a film
matte painting, muted desaturated color palette, gentle film grain, dramatic
but soft lighting, no text, no watermark, no people, no logos, wide 16:9
landscape composition.

Scene: a snowy mountain pass at dusk. Dark pine forest on the slopes, a
frozen lake reflecting cold blue light, a tiny cabin with ONE warm lit
window in the distance, light snowfall drifting. Quiet, intimate, slightly
melancholic mood.

Palette: deep blue-black shadows, cold steel-blue mids, pale silver light,
one small warm amber accent from the cabin window.
```

### 3. `skills.png` — Tropical coast at midday

```
Hand-painted 2D illustration in a cinematic storybook style, soft painterly
textures with visible brush strokes, layered atmospheric depth like a film
matte painting, muted desaturated color palette, gentle film grain, dramatic
but soft lighting, no text, no watermark, no people, no logos, wide 16:9
landscape composition.

Scene: a tropical coastline at bright midday seen from a railway line.
Turquoise sea on one side, palm trees close to the tracks, bright sun
sparkling on the water, soft humid haze. Joyful, open, energetic mood. This
is the BRIGHTEST scene — keep it airy and luminous, not dark.

Palette: deep teal shadows, bright turquoise mids, warm cream highlights,
soft orange sun accent.
```

### 4. `experience.png` — Rice terraces at morning

```
Hand-painted 2D illustration in a cinematic storybook style, soft painterly
textures with visible brush strokes, layered atmospheric depth like a film
matte painting, muted desaturated color palette, gentle film grain, dramatic
but soft lighting, no text, no watermark, no people, no logos, wide 16:9
landscape composition.

Scene: terraced green rice fields in Southeast Asia in early morning. Low
mist sits between the terraces. Distant volcanic hills fade into soft light.
A few tiny farmers in conical hats are FAR away (small silhouettes only).
Fresh, grounded, peaceful mood.

Palette: deep forest-green shadows, fresh mid-green mids, pale misty
highlights, soft yellow-green accent.
```

### 5. `projects.png` — Desert at golden hour

```
Hand-painted 2D illustration in a cinematic storybook style, soft painterly
textures with visible brush strokes, layered atmospheric depth like a film
matte painting, muted desaturated color palette, gentle film grain, dramatic
but soft lighting, no text, no watermark, no people, no logos, wide 16:9
landscape composition.

Scene: a desert at golden hour seen from a railway line. Red rock
formations, long dramatic shadows, a low orange sun near the horizon, light
dust drifting in the air. Bold, dramatic, warm mood — the most cinematic of
the seven.

Palette: deep reddish-brown shadows, burnt-orange mids, golden light,
bright amber accent.
```

### 6. `memories.png` — Rainy neon city at night

```
Hand-painted 2D illustration in a cinematic storybook style, soft painterly
textures with visible brush strokes, layered atmospheric depth like a film
matte painting, muted desaturated color palette, gentle film grain, dramatic
but soft lighting, no text, no watermark, no people, no logos, wide 16:9
landscape composition.

Scene: a rainy night in a large city seen from an elevated railway. Blurred
cyan and magenta neon signs glow through the rain, wet streets reflect the
lights below, shallow atmospheric depth like looking through misted glass.
Nostalgic, moody, cinematic night mood.

Palette: near-black blue shadows, deep indigo mids, cyan and magenta neon
accents ONLY (keep them as accents, not everywhere).
```

### 7. `contact.png` — Night station arrival

```
Hand-painted 2D illustration in a cinematic storybook style, soft painterly
textures with visible brush strokes, layered atmospheric depth like a film
matte painting, muted desaturated color palette, gentle film grain, dramatic
but soft lighting, no text, no watermark, no people, no logos, wide 16:9
landscape composition.

Scene: a small quiet railway station at night. Warm platform lamps glowing,
light drizzle, soft steam drifting, an empty bench on the platform. Calm,
cozy, welcoming "end of journey" mood — the warmest night scene.

Palette: deep blue-black shadows, dark slate mids, warm amber lamplight,
golden accent.
```

## STEP 2 — Interior frame (`frame.png`)

This one is different: it's the inside of the train carriage, NOT a landscape. The window area must be flat pure green `#00FF00` so I can key it out.

```
Hand-painted 2D illustration, cinematic storybook style, soft painterly
textures, muted desaturated palette, no text, no watermark, no people,
symmetrical composition, wide 16:9.

Scene: looking straight at the window of a vintage passenger train carriage
interior. Dark polished wood paneling, brass fittings, a small wooden table
in the foreground holding a closed leather journal, a teacup on a saucer and
a small brass table lamp. A heavy curtain edge on the left side. Dim warm
cabin lighting. IMPORTANT: the entire window glass area is filled with flat
solid pure green color (#00FF00) — a perfect clean rectangle of green, no
gradient, no reflection, no scenery visible through it.
```

If ChatGPT won't give a clean green window, generate it anyway and tell me — I'll fix it with image editing.

## STEP 3 — Tunnel transition clips (optional)

The site already has a procedural tunnel effect, so these are optional polish. If you want them, generate ONE image and animate later, or skip entirely — the fallback looks good.

```
Hand-painted 2D illustration, cinematic storybook style, muted palette,
no text, no people, 16:9.

Scene: inside a railway tunnel seen from the train window. Deep darkness,
rhythmic passing wall lamps creating streaks of warm light, a faint glow
ahead. Mysterious, transitional mood.
```

## STEP 7 — Station intro (`station.png` → `station.mp4/.webm`)

The journey now opens on a railway platform before the train leaves. Generate ONE keyframe, then animate it into an 8-second clip like the other scenes.

```
Hand-painted 2D illustration in a cinematic storybook style, soft painterly
textures with visible brush strokes, layered atmospheric depth like a film
matte painting, muted desaturated color palette, gentle film grain, dramatic
but soft lighting, no text, no watermark, no people, no logos, wide 16:9
landscape composition.

Scene: a small countryside railway platform at golden hour, seen from the
platform looking down the tracks. Warm amber sunset light rakes across the
wooden platform boards. A vintage passenger train waits at the platform —
seen slightly from the side, dark green and brass-colored, soft steam
rising from underneath. A vintage hanging station sign and a lone lamp
post glow warmly. Distant fields and a hazy tree line behind the train.
Calm, anticipatory "about to depart" mood — this is the FIRST scene of the
journey.

Palette: deep amber-brown shadows, warm gold mids, soft peach highlights,
muted teal accents on the train.
```

Save/convert as:
- `public/media/posters/station.webp` (the still, cropped 16:9)
- `public/media/video/station.mp4` + `station.webm` (8s, 24fps, slow gentle motion — steam drifting, light flicker)

Audio is optional — the intro reuses the home ambience. If you want a dedicated one, generate `ambience-station.ogg` (soft platform ambience: distant birds, rail hum, wind).

Until the clip exists the intro shows the poster with a styled CSS platform — nothing breaks.

## STEP 6 — Memories photos

Use YOUR OWN real travel photos (never AI). For each: place, date, caption, 2–3 sentence story. 8–12 photos total.

## After generating

Drop everything into `E:\AyushiPortfolio\assets-src\` and tell me. I'll:
1. Check each image (crop to 16:9, fix the green window if needed)
2. Give you the image-to-video prompts for Kling/Hailuo (they animate stills into 8-second clips)
3. Wire everything into the site
