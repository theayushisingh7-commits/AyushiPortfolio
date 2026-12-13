import { SCENES, TRANSITION_VH, INTRO_VH } from '@/config/scenes.config';

export interface SegmentLayout {
  vhPx: number;
  /** px length of the station intro before scene 0 */
  introLenPx: number;
  /** px offset where the intro->home transition begins */
  introTransitionStart: number;
  /** sceneStart[i] = px offset where scene i begins */
  sceneStart: number[];
  /** transitionStart[i] = px offset of the transition leaving scene i (len = n-1) */
  transitionStart: number[];
  sceneLenPx: number[];
  transitionLenPx: number;
  totalHeightPx: number;
}

export type Segment =
  | { type: 'intro'; progress: number }
  | { type: 'scene'; index: number; progress: number }
  | { type: 'transition'; index: number; progress: number }; // index = segment being left; -1 = leaving the intro

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function buildLayout(vhPx: number): SegmentLayout {
  const introLenPx = INTRO_VH * vhPx;
  const transitionLenPx = TRANSITION_VH * vhPx;
  const introTransitionStart = introLenPx;

  const sceneStart: number[] = [];
  const transitionStart: number[] = [];
  const sceneLenPx: number[] = [];
  // intro + intro->home transition come first, then scene/transition pairs
  let cursor = introLenPx + transitionLenPx;
  SCENES.forEach((s, i) => {
    sceneStart.push(cursor);
    const len = s.scrollLengthVh * vhPx;
    sceneLenPx.push(len);
    cursor += len;
    if (i < SCENES.length - 1) {
      transitionStart.push(cursor);
      cursor += transitionLenPx;
    }
  });
  return {
    vhPx,
    introLenPx,
    introTransitionStart,
    sceneStart,
    transitionStart,
    sceneLenPx,
    transitionLenPx,
    totalHeightPx: cursor,
  };
}

export function getSegmentAt(scrollY: number, layout: SegmentLayout): Segment {
  const y = Math.max(0, scrollY);
  if (y < layout.introLenPx) {
    return { type: 'intro', progress: y / layout.introLenPx };
  }
  if (y < layout.introTransitionStart + layout.transitionLenPx) {
    return {
      type: 'transition',
      index: -1,
      progress: (y - layout.introTransitionStart) / layout.transitionLenPx,
    };
  }
  for (let i = 0; i < SCENES.length; i++) {
    const start = layout.sceneStart[i];
    const len = layout.sceneLenPx[i];
    const end = start + len;
    if (y >= start && y < end) {
      // The last scene can never be scrolled past: max scrollY is
      // totalHeight - 100vh, capping its raw progress at
      // (len - 100vh) / len (0.5 for a 200vh scene) — which made every
      // timeline beat after 0.5 (Contact's stamps/end card) unreachable.
      // Normalize the last scene by its actually-scrollable distance so
      // progress reaches 1 exactly at the bottom of the page.
      const effectiveLen =
        i === SCENES.length - 1 ? Math.max(1, len - layout.vhPx * 100) : len;
      return { type: 'scene', index: i, progress: clamp01((y - start) / effectiveLen) };
    }
  }
  for (let i = 0; i < layout.transitionStart.length; i++) {
    const start = layout.transitionStart[i];
    const end = start + layout.transitionLenPx;
    if (y >= start && y < end) {
      return { type: 'transition', index: i, progress: (y - start) / layout.transitionLenPx };
    }
  }
  // y beyond total height -> clamp to end of last scene
  const last = SCENES.length - 1;
  return { type: 'scene', index: last, progress: 1 };
}

/** Map a scene's local progress (0..1) to enter/dwell/exit phase. */
export function scenePhase(progress: number): 'enter' | 'dwell' | 'exit' {
  if (progress < 0.15) return 'enter';
  if (progress <= 0.85) return 'dwell';
  return 'exit';
}
