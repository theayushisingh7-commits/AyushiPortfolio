import { create } from 'zustand';
import type { Phase } from '@/config/tokens';
import { SCENES } from '@/config/scenes.config';
import type { Segment } from '@/engine/segments';
import type { ScrollEngineHandle } from '@/engine/ScrollEngine';

declare global {
  interface Window {
    __scrollEngine: ScrollEngineHandle | null;
  }
}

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
  /** scene/station ids the video layer should have mounted (changes rarely) */
  videoFrom: string;
  videoTo: string;

  set: (partial: Partial<JourneyStore>) => void;
  toggleAudio: () => void;
  setModal: (id: string | null) => void;
  resetScroll: () => void;
  navigate: (index: number) => void;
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
  videoFrom: 'station',
  videoTo: SCENES[0].id,

  set: (partial) => set(partial),
  toggleAudio: () => {
    const next = !get().audioEnabled;
    set({ audioEnabled: next });
    localStorage.setItem('journey-audio', next ? 'on' : 'off');
  },
  setModal: (id) => set({ activeModal: id }),
  resetScroll: () => set({ sceneIndex: 0, sceneProgress: 0, globalProgress: 0 }),
  navigate: (index) => {
    const engine = window.__scrollEngine;
    if (!engine) return;
    const st = get();
    if (st.fastTravelTarget !== null) return;
    if (index === st.sceneIndex) return;

    import('@/audio/AudioManager').then(({ audio }) => audio.playFx('whoosh'));
    set({ phase: 'fast-travel', fastTravelTarget: index, fastTravelP: 0 });

    const proxy = { p: 0 };
    const jumped = { done: false };
    import('gsap').then(({ default: gsap }) => {
      gsap.to(proxy, {
        p: 1,
        duration: 1.4,
        ease: 'power1.inOut',
        onUpdate: () => {
          set({ fastTravelP: proxy.p });
          if (!jumped.done && proxy.p >= 0.5) {
            jumped.done = true;
            const y = engine.layout.sceneStart[index];
            engine.scrollToProgress(y);
            history.replaceState(null, '', `#${SCENES[index].id}`);
            import('@/audio/AudioManager').then(({ audio }) => audio.playFx('brakes'));
          }
        },
        onComplete: () => {
          set({ phase: 'scene', fastTravelTarget: null, fastTravelP: 0 });
        },
      });
    });
  },
}));

export const SCENE_COUNT = SCENES.length;
