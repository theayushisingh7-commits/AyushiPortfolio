import type { Segment } from './segments';

export interface SceneSignal {
  /** 0..1 master opacity envelope (enter/dwell/exit + tunnel fades) */
  opacity: number;
  /** 0..1 progress to feed the scene's GSAP timeline */
  progress: number;
  /** true when this scene should be interactive */
  active: boolean;
  /** true when scene is at all visible (for mounting decisions) */
  mounted: boolean;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * Map the global segment to what scene `idx` should do this frame.
 * - scene segment at idx: timeline.progress = scene progress; opacity ramps
 *   in during enter (0-15%) and out during exit (85-100%).
 * - transition leaving idx (seg.index === idx): opacity fades out over the
 *   transition's first 15%, timeline pinned at 1.
 * - transition arriving at idx (seg.index === idx-1): opacity fades in over
 *   the transition's last 15%, timeline progress maps 0.85..1 -> 0..0.15.
 */
export function sceneSignal(seg: Segment | null, idx: number): SceneSignal {
  if (!seg) return { opacity: 0, progress: 0, active: false, mounted: false };

  // during the station intro no scene content is visible
  if (seg.type === 'intro') {
    return { opacity: 0, progress: 0, active: false, mounted: false };
  }

  if (seg.type === 'scene') {
    if (seg.index === idx) {
      const p = seg.progress;
      // Home at the very top should already be visible (post-boarding view);
      // everywhere else content fades in across the enter phase.
      const enter = idx === 0 && p === 0 ? 1 : smooth(clamp01(p / 0.15));
      const exit = smooth(clamp01((1 - p) / 0.15));
      const opacity = Math.min(enter, exit);
      return { opacity, progress: p, active: p > 0.1 && p < 0.95, mounted: true };
    }
    // adjacent scenes stay mounted (cheap) but invisible
    if (Math.abs(seg.index - idx) === 1) {
      return { opacity: 0, progress: seg.index < idx ? 1 : 0, active: false, mounted: true };
    }
    return { opacity: 0, progress: 0, active: false, mounted: false };
  }

  // transition
  const tp = seg.progress;
  if (seg.index === idx) {
    // leaving this scene
    const opacity = 1 - smooth(clamp01(tp / 0.15));
    return { opacity, progress: 1, active: false, mounted: true };
  }
  if (seg.index === idx - 1) {
    // arriving at this scene: keep content hidden through the transition —
    // the scene's own enter fade (first 15%) brings it in exactly once,
    // avoiding a visible opacity dip at the segment boundary
    return { opacity: 0, progress: 0, active: false, mounted: true };
  }
  if (Math.abs(seg.index - idx) <= 1) {
    return { opacity: 0, progress: 0, active: false, mounted: true };
  }
  return { opacity: 0, progress: 0, active: false, mounted: false };
}
