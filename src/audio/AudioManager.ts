import { Howl, Howler } from 'howler';
import { useJourneyStore } from '@/state/useJourneyStore';
import { ambient, type AmbKey } from './AmbientSynth';
import type { Segment } from '@/engine/segments';
import { SCENES } from '@/config/scenes.config';

/**
 * Singleton audio manager. Channels: rail (loop), ambience (per-scene
 * procedural soundscape via AmbientSynth, crossfaded), fx (one-shots).
 * Audio never starts before `unlock()` is called from the Board the Train
 * click.
 */
class AudioManager {
  private rail: Howl | null = null;
  private unlocked = false;
  private missing = new Set<string>();

  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    Howler.volume(0.6);
    this.startRail();
    ambient.ensure();
    this.applyAmbience(ambienceKeyForSegment(useJourneyStore.getState().segment));
    if (!useJourneyStore.getState().audioEnabled) this.setEnabled(false);
  }

  private startRail() {
    if (this.rail) return;
    try {
      this.rail = new Howl({
        src: ['/media/audio/rail-loop.ogg', '/media/audio/rail-loop.mp3'],
        loop: true,
        volume: 0,
        html5: true,
        onloaderror: () => this.miss('/media/audio/rail-loop.ogg'),
      });
      this.rail.play();
    } catch {
      /* audio optional */
    }
  }

  /** Crossfade ambience to the soundscape for `key`. */
  applyAmbience(key: AmbKey) {
    ambient.play(key);
  }

  /** Rail channel follows scroll velocity: rate 0.8..1.3, volume 0.2..0.6. */
  updateRail(velocity: number) {
    if (!this.rail || !this.unlocked) return;
    const speed = Math.min(1, Math.abs(velocity) * 400);
    const rate = 0.8 + speed * 0.5;
    const vol = this.unlocked && useJourneyStore.getState().audioEnabled ? 0.2 + speed * 0.4 : 0;
    this.rail.rate(rate);
    this.rail.volume(vol);
  }

  playFx(name: 'whistle' | 'whoosh' | 'brakes' | 'ui-tick') {
    if (!this.unlocked || !useJourneyStore.getState().audioEnabled) return;
    const map = {
      whistle: '/media/audio/whistle.ogg',
      whoosh: '/media/audio/whoosh.ogg',
      brakes: '/media/audio/brakes.ogg',
      'ui-tick': '/media/audio/ui-tick.ogg',
    } as const;
    const url = map[name];
    if (this.missing.has(url)) return;
    try {
      const h = new Howl({ src: [url], volume: 0.5, html5: true });
      h.on('loaderror', () => this.missing.add(url));
      h.play();
    } catch {
      /* fx optional */
    }
  }

  setEnabled(on: boolean) {
    Howler.mute(!on);
    ambient.setEnabled(on);
  }

  private miss(url: string) {
    this.missing.add(url);
    console.warn(`[audio] missing or failed: ${url} — skipped`);
  }
}

/** Map the current scroll segment to its ambience soundscape. */
export function ambienceKeyForSegment(seg: Segment | null): AmbKey {
  if (!seg || seg.type === 'intro') return 'station';
  if (seg.type === 'transition') {
    if (seg.index === -1) return 'station';
    return SCENES[Math.min(seg.index + 1, SCENES.length - 1)].id;
  }
  return SCENES[seg.index].id;
}

export const audio = new AudioManager();
