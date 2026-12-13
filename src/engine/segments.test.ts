import { describe, it, expect } from 'vitest';
import { buildLayout, getSegmentAt, scenePhase } from './segments';
import { SCENES, INTRO_VH, TRANSITION_VH } from '@/config/scenes.config';

const VH = 800;
const layout = buildLayout(VH);
const introLen = INTRO_VH * VH;
const transLen = TRANSITION_VH * VH;
const base = introLen + transLen; // scene 0 starts after intro + intro transition
const sceneLen = (i: number) => SCENES[i].scrollLengthVh * VH;

describe('buildLayout', () => {
  it('creates 7 scenes and 6 scene transitions', () => {
    expect(layout.sceneStart).toHaveLength(7);
    expect(layout.transitionStart).toHaveLength(6);
  });

  it('total height is intro + transitions + scenes', () => {
    const sceneTotal = SCENES.reduce((sum, s) => sum + s.scrollLengthVh, 0);
    expect(layout.totalHeightPx).toBe(
      (INTRO_VH + TRANSITION_VH + sceneTotal + 6 * TRANSITION_VH) * VH,
    );
  });

  it('scene 0 starts after intro + intro transition', () => {
    expect(layout.sceneStart[0]).toBe(base);
    expect(layout.introLenPx).toBe(introLen);
    expect(layout.introTransitionStart).toBe(introLen);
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
  it('start of scroll is the intro', () => {
    expect(getSegmentAt(0, layout)).toEqual({ type: 'intro', progress: 0 });
  });

  it('middle of intro', () => {
    expect(getSegmentAt(introLen / 2, layout)).toEqual({
      type: 'intro',
      progress: 0.5,
    });
  });

  it('intro -> home transition is index -1', () => {
    const y = introLen + transLen / 2;
    expect(getSegmentAt(y, layout)).toEqual({
      type: 'transition',
      index: -1,
      progress: 0.5,
    });
  });

  it('scene 0 starts right after the intro transition', () => {
    expect(getSegmentAt(base, layout)).toEqual({ type: 'scene', index: 0, progress: 0 });
  });

  it('middle of first scene', () => {
    const y = base + sceneLen(0) / 2;
    expect(getSegmentAt(y, layout)).toEqual({ type: 'scene', index: 0, progress: 0.5 });
  });

  it('end of first scene -> start of transition 0', () => {
    const y = base + sceneLen(0);
    expect(getSegmentAt(y, layout)).toEqual({ type: 'transition', index: 0, progress: 0 });
  });

  it('mid transition 0 -> scene 1 after it', () => {
    const y = base + sceneLen(0) + transLen / 2;
    expect(getSegmentAt(y, layout)).toEqual({ type: 'transition', index: 0, progress: 0.5 });
    const y2 = base + sceneLen(0) + transLen + sceneLen(1) / 2;
    expect(getSegmentAt(y2, layout)).toEqual({ type: 'scene', index: 1, progress: 0.5 });
  });

  it('last scene reaches progress 1 at max scroll (total - 100vh)', () => {
    // Regression: raw progress capped at (len-100vh)/len, making every
    // Contact timeline beat after that unreachable (stamps, end card).
    const maxScroll = layout.totalHeightPx - 100 * VH;
    const seg = getSegmentAt(maxScroll, layout);
    expect(seg).toEqual({ type: 'scene', index: 6, progress: 1 });
  });

  it('last scene end clamps to progress 1', () => {
    const seg = getSegmentAt(layout.totalHeightPx + 5000, layout);
    expect(seg).toEqual({ type: 'scene', index: 6, progress: 1 });
  });

  it('negative scroll clamps to intro', () => {
    expect(getSegmentAt(-100, layout)).toEqual({ type: 'intro', progress: 0 });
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
