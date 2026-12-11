import { SCENES, TRANSITION_VH } from '@/config/scenes.config';

export interface SegmentLayout {
  vhPx: number;
  /** sceneStart[i] = px offset where scene i begins */
  sceneStart: number[];
  /** transitionStart[i] = px offset of the transition leaving scene i (len = n-1) */
  transitionStart: number[];
  sceneLenPx: number[];
  transitionLenPx: number;
  totalHeightPx: number;
}

export type Segment =
  | { type: 'scene'; index: number; progress: number }
  | { type: 'transition'; index: number; progress: number }; // index = scene being left (0..n-2)

export function buildLayout(vhPx: number): SegmentLayout {
  const sceneStart: number[] = [];
  const transitionStart: number[] = [];
  const sceneLenPx: number[] = [];
  let cursor = 0;
  SCENES.forEach((s, i) => {
    sceneStart.push(cursor);
    const len = s.scrollLengthVh * vhPx;
    sceneLenPx.push(len);
    cursor += len;
    if (i < SCENES.length - 1) {
      transitionStart.push(cursor);
      cursor += TRANSITION_VH * vhPx;
    }
  });
  return {
    vhPx,
    sceneStart,
    transitionStart,
    sceneLenPx,
    transitionLenPx: TRANSITION_VH * vhPx,
    totalHeightPx: cursor,
  };
}

export function getSegmentAt(scrollY: number, layout: SegmentLayout): Segment {
  const y = Math.max(0, scrollY);
  for (let i = 0; i < SCENES.length; i++) {
    const start = layout.sceneStart[i];
    const end = start + layout.sceneLenPx[i];
    if (y >= start && y < end) {
      return { type: 'scene', index: i, progress: (y - start) / layout.sceneLenPx[i] };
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
