import { forwardRef, useEffect, useRef } from 'react';
import { useJourneyStore } from '@/state/useJourneyStore';
import { SCENES, sceneById, type SceneConfig, type SceneId } from '@/config/scenes.config';
import { VideoStage, type VideoStageHandle } from './VideoStage';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};

type SlotId = SceneId | 'station';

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
 * Owns the mounted scene videos (from store.videoFrom / videoTo — 'station'
 * is rendered by StationIntro instead) and maps scroll velocity to
 * playbackRate. Reads the store inside rAF — no React re-renders at scroll
 * frequency. Slots are keyed by scene id so a video never remounts mid-flight.
 */
export function VideoLayer() {
  const reducedMotion = useJourneyStore((s) => s.reducedMotion);
  const videoFrom = useJourneyStore((s) => s.videoFrom) as SlotId;
  const videoTo = useJourneyStore((s) => s.videoTo) as SlotId;
  const slots = useRef(new Map<SceneId, VideoStageHandle>());
  const rates = useRef<Record<string, number>>({});
  const zoomRef = useRef<HTMLDivElement>(null);
  const lastTs = useRef(0);

  const ids = Array.from(new Set<SlotId>([videoFrom, videoTo])).filter(
    (id): id is SceneId => id !== 'station',
  );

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
      const smoothRate = 1 - Math.exp(-dt / 0.4);

      // mounted scene ids right now (read fresh — the pair changes over time)
      const mounted = Array.from(
        new Set<SlotId>([st.videoFrom as SlotId, st.videoTo as SlotId]),
      ).filter((id): id is SceneId => id !== 'station');

      // --- opacity per mounted scene id -------------------------------------
      // returns 0..1; only ids present in `mounted` are ever non-zero
      const opacityFor = (id: SceneId): number => {
        if (segment.type === 'intro') return 0;
        if (segment.type === 'transition') {
          if (segment.index === -1) {
            // station -> home: home fades in while the window is still small
            return id === SCENES[0].id ? smooth((segment.progress - 0.3) / 0.35) : 0;
          }
          const from = SCENES[segment.index];
          const to = SCENES[Math.min(segment.index + 1, SCENES.length - 1)];
          const tp = segment.progress;
          if (id === from.id) {
            return tp < 0.42 ? 1 : tp > 0.58 ? 0 : 1 - (tp - 0.42) / 0.16;
          }
          if (id === to.id) {
            return tp < 0.42 ? 0 : tp > 0.58 ? 1 : (tp - 0.42) / 0.16;
          }
          return 0;
        }
        // scene segment
        return id === SCENES[segment.index].id ? 1 : 0;
      };

      // --- playback rate per mounted scene id --------------------------------
      const rateFor = (id: SceneId): number => {
        const cfg = sceneById(id);
        // ping-pong clips play at a constant speed — scroll must not
        // speed them up or reverse their direction
        if (cfg.video.pingPong) return cfg.video.baseRate;
        const sceneProg =
          segment.type === 'scene' && SCENES[segment.index].id === id
            ? segment.progress
            : undefined;
        const target = computeRate(cfg, velNorm, sceneProg);
        const prev = rates.current[id] ?? target;
        const next = lerp(prev, target, smoothRate);
        rates.current[id] = next;
        return next;
      };

      for (const id of mounted) {
        const h = slots.current.get(id);
        if (!h) continue;
        if (!st.reducedMotion) h.setRate(rateFor(id));
        h.setOpacity(opacityFor(id));
      }

      // --- camera zoom --------------------------------------------------------
      // home intro push + a subtle push-in during every window transition
      let zoom = 1;
      if (segment.type === 'scene' && segment.index === 0) {
        const t = clamp01((segment.progress - 0.5) / 0.34);
        const s = t * t * (3 - 2 * t);
        zoom = lerp(1.18, 1, s);
      } else if (segment.type === 'transition') {
        zoom = 1 + Math.sin(segment.progress * Math.PI) * 0.06;
        // intro→home: hand off continuously into the home scene's 1.18
        // push-in scale above (was a 1.0 → 1.18 jump at the boundary)
        if (segment.index === -1 && segment.progress >= 0.5) {
          const t = clamp01((segment.progress - 0.5) / 0.5);
          zoom = lerp(zoom, 1.18, t * t * (3 - 2 * t));
        }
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
      {ids.map((id) => (
        <Slot
          key={id}
          ref={(h) => {
            if (h) slots.current.set(id, h);
            else slots.current.delete(id);
          }}
          sceneId={id}
          reduced={reducedMotion}
        />
      ))}
    </div>
  );
}
