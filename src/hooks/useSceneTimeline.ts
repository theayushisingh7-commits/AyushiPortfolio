import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { progressRef } from '@/scenes/progressRef';

/**
 * Builds a paused GSAP timeline for a scene and scrubs it with the scene's
 * scroll progress every frame. `build` receives the timeline and the root
 * element ref; return cleanup if needed.
 *
 * NOTE: must rebuild on every effect run — StrictMode double-invokes
 * effects in dev, and a "build once" guard leaves a killed timeline behind.
 */
export function useSceneTimeline(
  index: number,
  build: (tl: gsap.core.Timeline, root: HTMLElement) => void,
) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const tl = gsap.timeline({ paused: true });
    try {
      build(tl, root);
    } catch (err) {
      // a broken build must never leave content invisible — strip the
      // inline styles fromTo already applied and show everything
      console.error(`[scene ${index}] timeline build failed`, err);
      tl.kill();
      root.querySelectorAll('[data-el]').forEach((el) => {
        (el as HTMLElement).style.removeProperty('opacity');
        (el as HTMLElement).style.removeProperty('transform');
      });
      return;
    }
    // Pad the timeline to a true duration of 1.0 so tween positions map
    // 1:1 onto scene progress. GSAP's tl.progress(p) is normalized by the
    // timeline's total duration — without padding, a scene whose tweens
    // end at 0.30 (e.g. Experience) stretched them across the ENTIRE scene
    // (subheading animating during progress 0.6–1.0 while the filmstrip
    // driver, which uses raw progress fractions, started moving at 0.34).
    const builtDuration = tl.duration();
    if (builtDuration < 1) {
      tl.to({}, { duration: 1 - builtDuration }, builtDuration);
    }
    tl.progress(0);

    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const p = progressRef.get(index);
      if (p !== undefined && Math.abs(tl.progress() - p) > 0.0004) {
        tl.progress(p);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      tl.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  return rootRef;
}
