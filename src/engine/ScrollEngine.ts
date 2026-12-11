import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useJourneyStore } from '@/state/useJourneyStore';
import { buildLayout, getSegmentAt } from './segments';
import { SCENES } from '@/config/scenes.config';

gsap.registerPlugin(ScrollTrigger);

export interface ScrollEngineHandle {
  lenis: Lenis;
  layout: ReturnType<typeof buildLayout>;
  scrollToScene: (index: number) => void;
  scrollToProgress: (y: number) => void;
  destroy: () => void;
}

const VELOCITY_WINDOW = 8; // frames

export function createScrollEngine(): ScrollEngineHandle {
  const store = useJourneyStore;

  // vhPx = pixels per 1vh (innerHeight / 100); scene lengths are in vh units
  let vhPx = window.innerHeight / 100;
  let layout = buildLayout(vhPx);

  // spacer height is set by React via CSS; ensure ScrollTrigger sees it
  const lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 1 });

  lenis.on('scroll', ScrollTrigger.update);

  const ticker = (time: number) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(ticker);
  gsap.ticker.lagSmoothing(0);

  // per-frame state computation
  let lastScroll = 0;
  let lastTime = performance.now();
  const velSamples: number[] = [];
  let rafId = 0;

  const frame = () => {
    rafId = requestAnimationFrame(frame);
    const now = performance.now();
    const dt = Math.max(1, now - lastTime);
    const scroll = lenis.scroll ?? window.scrollY;
    const inst = (scroll - lastScroll) / dt; // px per ms
    velSamples.push(inst);
    if (velSamples.length > VELOCITY_WINDOW) velSamples.shift();
    lastScroll = scroll;
    lastTime = now;

    const avg = velSamples.reduce((a, b) => a + b, 0) / velSamples.length;

    const seg = getSegmentAt(scroll, layout);
    const st = store.getState();

    // intro segment borrows scene 0's identity for UI purposes
    const sceneIndex = seg.type === 'intro' ? 0 : Math.max(0, seg.index);
    const sceneProgress = seg.type === 'scene' ? seg.progress : seg.type === 'transition' ? 1 : 0;
    const globalProgress = layout.totalHeightPx > 0 ? Math.min(1, scroll / layout.totalHeightPx) : 0;

    const phase: 'scene' | 'transition' | 'fast-travel' =
      st.fastTravelTarget !== null ? 'fast-travel' : seg.type === 'transition' ? 'transition' : 'scene';

    // which two videos should be mounted? anchor -2 = intro, -1 = intro->home
    // transition, otherwise the scene index (scene and its outgoing transition
    // share the same pair so nothing remounts mid-transition).
    const anchor = seg.type === 'intro' ? -2 : seg.index;
    const videoFrom = anchor < 0 ? 'station' : SCENES[anchor].id;
    const videoTo = anchor < 0 ? SCENES[0].id : SCENES[Math.min(anchor + 1, SCENES.length - 1)].id;

    const prev = st.segment;
    const segChanged =
      !prev ||
      prev.type !== seg.type ||
      (prev.type !== 'intro' && seg.type !== 'intro' && prev.index !== seg.index) ||
      Math.abs(prev.progress - seg.progress) > 0.0005;

    if (
      st.sceneIndex !== sceneIndex ||
      Math.abs(st.sceneProgress - sceneProgress) > 0.0005 ||
      Math.abs(st.globalProgress - globalProgress) > 0.0005 ||
      st.phase !== phase ||
      st.videoFrom !== videoFrom ||
      st.videoTo !== videoTo ||
      segChanged
    ) {
      store.setState({
        sceneIndex,
        sceneProgress,
        globalProgress,
        phase: st.booted ? phase : 'loading',
        segment: seg,
        videoFrom,
        videoTo,
      });
    }
    if (Math.abs(st.scrollVelocity - avg) > 0.00001) {
      store.setState({ scrollVelocity: avg });
    }
  };
  rafId = requestAnimationFrame(frame);

  const onResize = () => {
    vhPx = window.innerHeight / 100;
    layout = buildLayout(vhPx);
    ScrollTrigger.refresh();
  };
  window.addEventListener('resize', onResize);

  return {
    lenis,
    get layout() {
      return layout;
    },
    scrollToScene(index: number) {
      const target = layout.sceneStart[index];
      lenis.scrollTo(target, { duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 3) });
    },
    scrollToProgress(y: number) {
      lenis.scrollTo(y, { immediate: true });
    },
    destroy() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      gsap.ticker.remove(ticker);
      lenis.destroy();
      ScrollTrigger.getAll().forEach((t) => t.kill());
    },
  };
}
