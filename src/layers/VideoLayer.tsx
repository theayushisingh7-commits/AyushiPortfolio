import { forwardRef, useEffect, useRef } from 'react';
import { useJourneyStore } from '@/state/useJourneyStore';
import { SCENES, type SceneConfig, type SceneId } from '@/config/scenes.config';
import { VideoStage, type VideoStageHandle } from './VideoStage';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const Slot = forwardRef<
  VideoStageHandle,
  { sceneId: SceneId; reduced: boolean }
>(function Slot({ sceneId, reduced }, ref) {
  return <VideoStage ref={ref} sceneId={sceneId} reduced={reduced} />;
});

function computeRate(cfg: SceneConfig, velNorm: number, sceneProg?: number): number {
  const base = cfg.video.baseRate * lerp(0.5, 2.0, velNorm);
  let rate = base;
  if (cfg.video.startRate !== undefined && sceneProg !== undefined) {
    rate = lerp(cfg.video.startRate, base, clamp01(sceneProg / 0.4));
  }
  if (cfg.video.endRate !== undefined && sceneProg !== undefined) {
    rate = lerp(base, cfg.video.endRate, clamp01((sceneProg - 0.8) / 0.2));
  }
  return rate;
}

/**
 * Owns the two visible scenes' videos (current + next) and maps scroll
 * velocity to playbackRate per spec §2.2 / §6.2. Reads the store inside rAF —
 * no React re-renders at scroll frequency.
 */
export function VideoLayer() {
  const reducedMotion = useJourneyStore((s) => s.reducedMotion);
  const sceneIndex = useJourneyStore((s) => s.sceneIndex);
  const stageA = useRef<VideoStageHandle>(null);
  const stageB = useRef<VideoStageHandle>(null);
  const zoomRef = useRef<HTMLDivElement>(null);
  const rates = useRef({ a: 1, b: 1 });
  const lastTs = useRef(0);

  // Mounted pair: [sceneIndex, sceneIndex+1]. During a transition leaving
  // scene i, sceneIndex is still i, so both videos stay mounted through it.
  const fromId = SCENES[Math.min(sceneIndex, SCENES.length - 1)].id;
  const toId = SCENES[Math.min(sceneIndex + 1, SCENES.length - 1)].id;

  useEffect(() => {
    let raf = 0;
    const tick = (ts: number) => {
      raf = requestAnimationFrame(tick);
      const dt = lastTs.current ? Math.min(0.1, (ts - lastTs.current) / 1000) : 0.016;
      lastTs.current = ts;
      const st = useJourneyStore.getState();
      const segment = st.segment;
      if (!segment) return;

      const velNorm = clamp01(Math.abs(st.scrollVelocity) / 0.06);
      const smooth = 1 - Math.exp(-dt / 0.4);
      const a = stageA.current;
      const b = stageB.current;

      const segIndex = segment.type === 'transition' ? segment.index : segment.index;
      const cfgFrom = SCENES[segIndex];
      const nextIdx = Math.min(segIndex + 1, SCENES.length - 1);
      const cfgTo = SCENES[nextIdx];
      const sceneProg = segment.type === 'scene' ? segment.progress : undefined;

      const rateA = lerp(rates.current.a, computeRate(cfgFrom, velNorm, sceneProg), smooth);
      const rateB = lerp(rates.current.b, computeRate(cfgTo, velNorm, undefined), smooth);
      rates.current = { a: rateA, b: rateB };

      if (!st.reducedMotion) {
        a?.setRate(rateA);
        b?.setRate(rateB);
      }

      if (segment.type === 'transition') {
        const tp = segment.progress;
        // crossfade hidden inside tunnel darkness: fade 42% -> 58%
        const opA = tp < 0.42 ? 1 : tp > 0.58 ? 0 : 1 - (tp - 0.42) / 0.16;
        const opB = tp < 0.42 ? 0 : tp > 0.58 ? 1 : (tp - 0.42) / 0.16;
        a?.setOpacity(opA);
        b?.setOpacity(opB);
      } else {
        a?.setOpacity(1);
        b?.setOpacity(0);
      }

      // home intro: scenery pushes in as the bogey window expands to fullscreen
      let zoom = 1;
      if (segment.type === 'scene' && segment.index === 0) {
        const t = clamp01((segment.progress - 0.5) / 0.34);
        const s = t * t * (3 - 2 * t);
        zoom = lerp(1.18, 1, s);
      }
      if (zoomRef.current) {
        zoomRef.current.style.transform = `scale(${zoom.toFixed(4)})`;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div ref={zoomRef} className="absolute inset-0 will-change-transform">
      <Slot key={`a-${fromId}`} ref={stageA} sceneId={fromId} reduced={reducedMotion} />
      {toId !== fromId && (
        <Slot key={`b-${toId}`} ref={stageB} sceneId={toId} reduced={reducedMotion} />
      )}
    </div>
  );
}
