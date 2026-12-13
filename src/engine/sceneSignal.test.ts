import { describe, it, expect } from 'vitest';
import { sceneSignal } from './sceneSignal';

/**
 * Regression tests for the transition pop glitch: a scene used to fade to
 * opacity 0 at the end of its scene segment, then the transition segment
 * restarted it at opacity 1 before fading again (visible → gone → visible
 * → gone). Opacity must be continuous across every segment boundary.
 */
describe('sceneSignal boundary continuity', () => {
  it('leaving scene: scene-end opacity == transition-start opacity', () => {
    const atSceneEnd = sceneSignal({ type: 'scene', index: 2, progress: 1 }, 2);
    const atTransStart = sceneSignal({ type: 'transition', index: 2, progress: 0 }, 2);
    expect(atSceneEnd.opacity).toBe(1);
    expect(atTransStart.opacity).toBe(atSceneEnd.opacity);
  });

  it('leaving scene fades out over the first 15% of the transition', () => {
    expect(sceneSignal({ type: 'transition', index: 1, progress: 0.075 }, 1).opacity).toBeCloseTo(0.5);
    expect(sceneSignal({ type: 'transition', index: 1, progress: 0.15 }, 1).opacity).toBe(0);
    expect(sceneSignal({ type: 'transition', index: 1, progress: 0.9 }, 1).opacity).toBe(0);
  });

  it('arriving scene: transition-end opacity == scene-start opacity', () => {
    const atTransEnd = sceneSignal({ type: 'transition', index: 1, progress: 1 }, 2);
    const atSceneStart = sceneSignal({ type: 'scene', index: 2, progress: 0 }, 2);
    expect(atTransEnd.opacity).toBe(0);
    expect(atSceneStart.opacity).toBe(atTransEnd.opacity);
    expect(atTransEnd.progress).toBe(atSceneStart.progress);
  });

  it('no one-frame flash at progress 0 (enter ramp starts at 0 for every scene)', () => {
    for (let idx = 0; idx < 7; idx++) {
      expect(sceneSignal({ type: 'scene', index: idx, progress: 0 }, idx).opacity).toBe(0);
    }
  });

  it('last scene stays visible at progress 1 (no outgoing transition)', () => {
    expect(sceneSignal({ type: 'scene', index: 6, progress: 1 }, 6).opacity).toBe(1);
  });

  it('enter ramp is monotonic through the first 15%', () => {
    const a = sceneSignal({ type: 'scene', index: 3, progress: 0.05 }, 3).opacity;
    const b = sceneSignal({ type: 'scene', index: 3, progress: 0.1 }, 3).opacity;
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(a);
    expect(b).toBeLessThanOrEqual(1);
  });
});
