import { Howl, Howler } from 'howler';
import { useJourneyStore } from '@/state/useJourneyStore';

/**
 * Singleton audio manager. Channels: rail (loop), ambience (per-scene loop,
 * crossfaded), fx (one-shots). Audio never starts before `unlock()` is called
 * from the Board the Train click.
 */
class AudioManager {
  private rail: Howl | null = null;
  private ambience: Howl | null = null;
  private ambienceId: SceneIdKey | null = null;
  private unlocked = false;
  private missing = new Set<string>();

  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    Howler.volume(0.6);
    this.startRail();
    this.applyAmbience(useJourneyStore.getState().sceneIndex);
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

  /** Crossfade ambience to the scene at `index`. */
  applyAmbience(index: number) {
    const id = (['home', 'about', 'skills', 'experience', 'projects', 'memories', 'contact'] as const)[
      index
    ];
    if (this.ambienceId === id) return;
    this.ambienceId = id;
    const srcs = [`/media/audio/ambience-${id}.ogg`, `/media/audio/ambience-${id}.mp3`];
    if (srcs.every((s) => this.missing.has(s))) return;

    const next = new Howl({
      src: srcs,
      loop: true,
      volume: 0,
      html5: true,
      onloaderror: (_id, err) => {
        // Howler gives no URL here; mark both candidates missing on failure
        if (err) srcs.forEach((s) => this.missing.add(s));
      },
    });
    const prev = this.ambience;
    const dur = 1500;
    next.play();
    const t0 = performance.now();
    const fade = () => {
      const k = Math.min(1, (performance.now() - t0) / dur);
      const target = useJourneyStore.getState().audioEnabled
        ? SCENE_AMBIENCE_VOL[id]
        : 0;
      next.volume(target * k);
      if (prev) {
        prev.volume(prev.volume() * (1 - k));
        if (k >= 1) prev.unload();
      }
      if (k < 1) requestAnimationFrame(fade);
    };
    fade();
    this.ambience = next;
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
  }

  private miss(url: string) {
    this.missing.add(url);
    console.warn(`[audio] missing or failed: ${url} — skipped`);
  }
}

type SceneIdKey =
  | 'home'
  | 'about'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'memories'
  | 'contact';

const SCENE_AMBIENCE_VOL: Record<SceneIdKey, number> = {
  home: 0.5,
  about: 0.45,
  skills: 0.5,
  experience: 0.45,
  projects: 0.45,
  memories: 0.5,
  contact: 0.5,
};

export const audio = new AudioManager();
