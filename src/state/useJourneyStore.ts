import { create } from 'zustand';
import type { Phase } from '@/config/tokens';
import { SCENES } from '@/config/scenes.config';
import type { Segment } from '@/engine/segments';

export interface JourneyStore {
  phase: Phase;
  sceneIndex: number;
  sceneProgress: number;
  globalProgress: number;
  scrollVelocity: number;
  audioEnabled: boolean;
  booted: boolean;
  reducedMotion: boolean;
  isDesktop: boolean;
  activeModal: string | null;
  fastTravelTarget: number | null;
  /** 0..1 progress of the compressed fast-travel tunnel sequence */
  fastTravelP: number;
  hudVisible: boolean;
  /** raw segment info, updated every frame — read imperatively, do not render from it */
  segment: Segment | null;

  set: (partial: Partial<JourneyStore>) => void;
  toggleAudio: () => void;
  setModal: (id: string | null) => void;
  resetScroll: () => void;
}

const prefersReduced =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const isDesktopView =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(min-width: 1024px) and (pointer: fine)').matches;

export const useJourneyStore = create<JourneyStore>((set, get) => ({
  phase: 'loading',
  sceneIndex: 0,
  sceneProgress: 0,
  globalProgress: 0,
  scrollVelocity: 0,
  audioEnabled: localStorage.getItem('journey-audio') === 'on',
  booted: false,
  reducedMotion: !!prefersReduced,
  isDesktop: !!isDesktopView,
  activeModal: null,
  fastTravelTarget: null,
  fastTravelP: 0,
  hudVisible: false,
  segment: null,

  set: (partial) => set(partial),
  toggleAudio: () => {
    const next = !get().audioEnabled;
    set({ audioEnabled: next });
    localStorage.setItem('journey-audio', next ? 'on' : 'off');
  },
  setModal: (id) => set({ activeModal: id }),
  resetScroll: () => set({ sceneIndex: 0, sceneProgress: 0, globalProgress: 0 }),
}));

export const SCENE_COUNT = SCENES.length;
