import { createNoise2D } from 'simplex-noise';

const noise = createNoise2D();

export interface SwayState {
  x: number; // px
  y: number;
  rot: number; // deg
}

const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * Camera sway driven by simplex noise. `t` is seconds, `energy` 0..1 scales
 * amplitude (grows with scroll velocity). Returns translate px + rotation deg.
 */
export function computeSway(t: number, energy: number): SwayState {
  const amp = 0.4 + energy * 0.6; // 3px max translate, 0.12deg max rot
  const x = noise(t * 0.35, 0) * 3 * amp;
  const y = noise(0, t * 0.3) * 2 * amp;
  const rot = noise(t * 0.22, 10) * 0.12 * amp;
  return { x, y, rot };
}

/** Rail-joint jitter: quick 1-2px offset on a ~1.4Hz loose rhythm. */
export function railJitter(t: number, speed: number): { x: number; y: number } {
  // speed 0..1 -> jitter amplitude
  const gate = Math.sin(t * Math.PI * 2 * 1.4);
  const active = smooth(Math.max(0, gate)) * (0.3 + speed * 0.7);
  const jx = noise(t * 9, 50) * 1.6 * active;
  const jy = noise(50, t * 9) * 1.2 * active;
  return { x: jx, y: jy };
}
