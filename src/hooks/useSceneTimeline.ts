import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { progressRef } from '@/scenes/progressRef';

/**
 * Builds a paused GSAP timeline for a scene and scrubs it with the scene's
 * scroll progress every frame. `build` receives the timeline and the root
 * element ref; return cleanup if needed.
 */
export function useSceneTimeline(
  index: number,
  build: (tl: gsap.core.Timeline, root: HTMLElement) => void,
) {
  const rootRef = useRef<HTMLDivElement>(null);
  const builtRef = useRef(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || builtRef.current) return;
    builtRef.current = true;

    const tl = gsap.timeline({ paused: true });
    build(tl, root);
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
