export type SceneId =
  | 'home'
  | 'about'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'memories'
  | 'contact';

export type ParticleType = 'none' | 'dust' | 'snow' | 'rain' | 'pollen' | 'glints' | 'drizzle';

export type BlendMode = 'multiply' | 'overlay' | 'soft-light' | 'screen';

export interface SceneConfig {
  id: SceneId;
  navLabel: string;
  scrollLengthVh: number;
  video: {
    webm: string;
    mp4: string;
    poster: string;
    baseRate: number;
    startRate?: number;
    endRate?: number;
    loopCrossfadeSec: number;
  };
  grade: {
    tint: string;
    tintOpacity: number;
    blend: BlendMode;
    haze: number;
    vignette: number;
  };
  particles: { type: ParticleType; intensity: number };
  glass: { droplets: number; frost: number; fog: number };
  audio: { ambience: string; volume: number };
  transitionOut?: { clip?: string; durationMs?: number };
}

export const TRANSITION_VH = 100;

export const SCENES: SceneConfig[] = [
  {
    id: 'home',
    navLabel: 'Home',
    scrollLengthVh: 300,
    video: {
      webm: '/media/video/home.webm',
      mp4: '/media/video/home.mp4',
      poster: '/media/posters/home.webp',
      baseRate: 1,
      startRate: 0.3,
      loopCrossfadeSec: 0,
    },
    grade: { tint: '#D9B77E', tintOpacity: 0.1, blend: 'soft-light', haze: 0.15, vignette: 0.35 },
    particles: { type: 'dust', intensity: 0.35 },
    glass: { droplets: 0, frost: 0, fog: 0.08 },
    audio: { ambience: '/media/audio/ambience-home.ogg', volume: 0.6 },
  },
  {
    id: 'about',
    navLabel: 'About',
    scrollLengthVh: 300,
    video: {
      webm: '/media/video/about.webm',
      mp4: '/media/video/about.mp4',
      poster: '/media/posters/about.webp',
      baseRate: 1,
      loopCrossfadeSec: 0,
    },
    grade: { tint: '#A9BCD3', tintOpacity: 0.12, blend: 'multiply', haze: 0.2, vignette: 0.45 },
    particles: { type: 'snow', intensity: 0.7 },
    glass: { droplets: 0.35, frost: 0.5, fog: 0.15 },
    audio: { ambience: '/media/audio/ambience-about.ogg', volume: 0.55 },
  },
  {
    id: 'skills',
    navLabel: 'Skills',
    scrollLengthVh: 300,
    video: {
      webm: '/media/video/skills.webm',
      mp4: '/media/video/skills.mp4',
      poster: '/media/posters/skills.webp',
      baseRate: 1,
      loopCrossfadeSec: 0,
    },
    grade: { tint: '#F6EBD0', tintOpacity: 0.08, blend: 'soft-light', haze: 0.08, vignette: 0.3 },
    particles: { type: 'glints', intensity: 0.6 },
    glass: { droplets: 0, frost: 0, fog: 0 },
    audio: { ambience: '/media/audio/ambience-skills.ogg', volume: 0.6 },
  },
  {
    id: 'experience',
    navLabel: 'Experience',
    scrollLengthVh: 300,
    video: {
      webm: '/media/video/experience.webm',
      mp4: '/media/video/experience.mp4',
      poster: '/media/posters/experience.webp',
      baseRate: 1,
      loopCrossfadeSec: 0,
    },
    grade: { tint: '#5E8C4A', tintOpacity: 0.1, blend: 'multiply', haze: 0.25, vignette: 0.4 },
    particles: { type: 'pollen', intensity: 0.6 },
    glass: { droplets: 0, frost: 0, fog: 0.35 },
    audio: { ambience: '/media/audio/ambience-experience.ogg', volume: 0.55 },
  },
  {
    id: 'projects',
    navLabel: 'Projects',
    scrollLengthVh: 300,
    video: {
      webm: '/media/video/projects.webm',
      mp4: '/media/video/projects.mp4',
      poster: '/media/posters/projects.webp',
      baseRate: 1,
      loopCrossfadeSec: 0,
    },
    grade: { tint: '#F2A541', tintOpacity: 0.12, blend: 'soft-light', haze: 0.15, vignette: 0.4 },
    particles: { type: 'dust', intensity: 0.8 },
    glass: { droplets: 0, frost: 0, fog: 0 },
    audio: { ambience: '/media/audio/ambience-projects.ogg', volume: 0.55 },
    transitionOut: { clip: '/media/video/tunnel-2.mp4', durationMs: 1400 },
  },
  {
    id: 'memories',
    navLabel: 'Memories',
    scrollLengthVh: 300,
    video: {
      webm: '/media/video/memories.webm',
      mp4: '/media/video/memories.mp4',
      poster: '/media/posters/memories.webp',
      baseRate: 1,
      loopCrossfadeSec: 0,
    },
    grade: { tint: '#2FD6E6', tintOpacity: 0.08, blend: 'screen', haze: 0.1, vignette: 0.5 },
    particles: { type: 'rain', intensity: 1 },
    glass: { droplets: 1, frost: 0, fog: 0.1 },
    audio: { ambience: '/media/audio/ambience-memories.ogg', volume: 0.6 },
  },
  {
    id: 'contact',
    navLabel: 'Contact',
    scrollLengthVh: 300,
    video: {
      webm: '/media/video/contact.webm',
      mp4: '/media/video/contact.mp4',
      poster: '/media/posters/contact.webp',
      baseRate: 1,
      endRate: 0.2,
      loopCrossfadeSec: 0,
    },
    grade: { tint: '#F0B866', tintOpacity: 0.12, blend: 'soft-light', haze: 0.18, vignette: 0.45 },
    particles: { type: 'drizzle', intensity: 0.5 },
    glass: { droplets: 0.8, frost: 0, fog: 0.2 },
    audio: { ambience: '/media/audio/ambience-contact.ogg', volume: 0.6 },
    transitionOut: { clip: '/media/video/tunnel-3.mp4', durationMs: 1400 },
  },
];

export const SCENE_IDS = SCENES.map((s) => s.id);
export const sceneById = (id: SceneId): SceneConfig => SCENES.find((s) => s.id === id)!;

/** Returns media base paths for a scene. */
export const sceneMedia = (id: SceneId) => ({
  videoWebm: `/media/video/${id}.webm`,
  videoMp4: `/media/video/${id}.mp4`,
  poster: `/media/posters/${id}.webp`,
  ambience: `/media/audio/ambience-${id}.ogg`,
  ambienceMp3: `/media/audio/ambience-${id}.mp3`,
});
