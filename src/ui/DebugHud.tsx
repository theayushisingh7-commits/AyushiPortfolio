import { useEffect, useRef } from 'react';
import { useJourneyStore } from '@/state/useJourneyStore';
import { SCENES } from '@/config/scenes.config';

/** Debug HUD toggled with the D key: segment, progress, velocity, rate. */
export function DebugHud() {
  const ref = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'd' && !e.metaKey && !e.ctrlKey) {
        useJourneyStore.setState((s) => ({ hudVisible: !s.hudVisible }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const el = ref.current;
      if (!el) return;
      const st = useJourneyStore.getState();
      const seg = st.segment;
      const segDesc = seg
        ? seg.type === 'intro'
          ? `intro p=${seg.progress.toFixed(3)}`
          : seg.type === 'scene'
            ? `scene ${SCENES[seg.index].id} p=${seg.progress.toFixed(3)}`
            : `transition ${seg.index}->${seg.index + 1} p=${seg.progress.toFixed(3)}`
        : '—';
      el.textContent = [
        `phase: ${st.phase}`,
        `segment: ${segDesc}`,
        `sceneIndex: ${st.sceneIndex}`,
        `sceneProgress: ${st.sceneProgress.toFixed(3)}`,
        `global: ${(st.globalProgress * 100).toFixed(1)}%`,
        `velocity: ${st.scrollVelocity.toExponential(2)}`,
        `reduced: ${st.reducedMotion} desktop: ${st.isDesktop}`,
      ].join('\n');
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const visible = useJourneyStore((s) => s.hudVisible);
  if (!visible) return null;
  return (
    <pre
      ref={ref}
      className="fixed bottom-2 left-2 z-[95] rounded bg-black/80 p-2 font-mono text-[11px] leading-tight text-green-300"
    />
  );
}
