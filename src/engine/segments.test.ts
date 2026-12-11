import { describe, it, expect } from 'vitest';
import { buildLayout, getSegmentAt, scenePhase } from './segments';
import { SCENES } from '@/config/scenes.config';

const VH = 800;
const layout = buildLayout(VH);
const sceneLen = (i: number) => SCENES[i].scrollLengthVh * VH;
const transLen = 100 * VH;

describe('buildLayout', () => {
  it('creates 7 scenes and 6 transitions', () => {
    expect(layout.sceneStart).toHaveLength(7);
    expect(layout.transitionStart).toHaveLength(6);
  });

  it('total height is 2700vh', () => {
    expect(layout.totalHeightPx).toBe(2700 * VH);
  });

  it('scene i starts right after previous transition', () => {
    for (let i = 1; i < 7; i++) {
      expect(layout.sceneStart[i]).toBe(
        layout.sceneStart[i - 1] + sceneLen(i - 1) + transLen,
      );
    }
  });
});

describe('getSegmentAt', () => {
  it('start of scroll is scene 0 progress 0', () => {
    expect(getSegmentAt(0, layout)).toEqual({ type: 'scene', index: 0, progress: 0 });
  });

  it('middle of first scene', () => {
    const y = sceneLen(0) / 2;
    expect(getSegmentAt(y, layout)).toEqual({ type: 'scene', index: 0, progress: 0.5 });
  });

  it('end of first scene -> start of transition 0', () => {
    const y = sceneLen(0);
    expect(getSegmentAt(y, layout)).toEqual({ type: 'transition', index: 0, progress: 0 });
  });

  it('mid transition 0 -> scene 1 after it', () => {
    const y = sceneLen(0) + transLen / 2;
    expect(getSegmentAt(y, layout)).toEqual({ type: 'transition', index: 0, progress: 0.5 });
    const y2 = sceneLen(0) + transLen + sceneLen(1) / 2;
    expect(getSegmentAt(y2, layout)).toEqual({ type: 'scene', index: 1, progress: 0.5 });
  });

  it('last scene end clamps to progress 1', () => {
    const seg = getSegmentAt(layout.totalHeightPx + 5000, layout);
    expect(seg).toEqual({ type: 'scene', index: 6, progress: 1 });
  });

  it('negative scroll clamps to scene 0', () => {
    expect(getSegmentAt(-100, layout)).toEqual({ type: 'scene', index: 0, progress: 0 });
  });

  it('works at every scene boundary', () => {
    for (let i = 0; i < 6; i++) {
      const start = layout.sceneStart[i + 1];
      expect(getSegmentAt(start, layout)).toEqual({
        type: 'scene',
        index: i + 1,
        progress: 0,
      });
    }
  });
});

describe('scenePhase', () => {
  it('maps enter/dwell/exit', () => {
    expect(scenePhase(0)).toBe('enter');
    expect(scenePhase(0.14)).toBe('enter');
    expect(scenePhase(0.15)).toBe('dwell');
    expect(scenePhase(0.5)).toBe('dwell');
    expect(scenePhase(0.85)).toBe('dwell');
    expect(scenePhase(0.9)).toBe('exit');
    expect(scenePhase(1)).toBe('exit');
  });
});
