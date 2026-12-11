/** Scene palettes from spec §7.2 + global tokens. */

export interface Palette {
  shadow: string;
  mid: string;
  light: string;
  accent: string;
  text: string;
}

export const PALETTES: Record<string, Palette> = {
  home: { shadow: '#0F1A2B', mid: '#4A5E78', light: '#D9B77E', accent: '#E58F65', text: '#F3ECDD' },
  about: { shadow: '#0B1220', mid: '#3C516B', light: '#A9BCD3', accent: '#E8A24A', text: '#EEF2F7' },
  skills: { shadow: '#0B3B44', mid: '#1FA3AD', light: '#F6EBD0', accent: '#F2994A', text: '#FFF8EA' },
  experience: { shadow: '#14261C', mid: '#5E8C4A', light: '#CFE0CF', accent: '#C9D77A', text: '#F4F7EE' },
  projects: { shadow: '#2A140F', mid: '#A5502D', light: '#D9A066', accent: '#F2A541', text: '#FFF1DE' },
  memories: { shadow: '#07080F', mid: '#121A2B', light: '#2FD6E6', accent: '#E0359E', text: '#E9F1FF' },
  contact: { shadow: '#0A0C12', mid: '#2B3B52', light: '#F0B866', accent: '#F0B866', text: '#F3E8D2' },
};

export const GLOBAL = {
  paper: '#EFE3CC',
  ink: '#3B2A2A',
  glassFill: 'rgba(255,255,255,0.08)',
  glassBorder: 'rgba(255,255,255,0.18)',
  radiusMin: '14px',
  radiusMax: '20px',
};

export type Phase = 'loading' | 'ready' | 'scene' | 'transition' | 'fast-travel';

export interface JourneyState {
  phase: Phase;
  sceneIndex: number;
  sceneProgress: number; // 0..1 within current scene segment
  globalProgress: number; // 0..1 across whole journey
  scrollVelocity: number; // smoothed px/frame-ish
  audioEnabled: boolean;
  booted: boolean; // Board the Train clicked
  reducedMotion: boolean;
  isDesktop: boolean;
  activeModal: string | null;
  fastTravelTarget: number | null;
  // transient, high-frequency — read via getState() in rAF, not React renders
}
