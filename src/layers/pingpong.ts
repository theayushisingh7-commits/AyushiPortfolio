/**
 * Ping-pong looping for a <video>: plays forward, then rewinds.
 *
 * Strategy:
 *  1. Forward playback at `getRate()`.
 *  2. Near the end, try native negative playbackRate (works in Firefox).
 *  3. If the browser doesn't actually reverse (Chromium clamps it), fall
 *     back to manually stepping currentTime backwards on rAF — a true
 *     rewind that works everywhere.
 *  4. At the start, flip forward again. Repeats forever.
 *
 * Returns a handle: `dir()` (current direction, for rate sign) and
 * `dispose()`.
 */
export function attachPingPong(
  v: HTMLVideoElement,
  getRate: () => number,
): { dir: () => 1 | -1; dispose: () => void } {
  let dir: 1 | -1 = 1;
  let mode: 'fwd' | 'neg' | 'manual' = 'fwd';
  let raf = 0;
  let lastTs = 0;
  let probeTimer = 0;

  const rate = () => Math.max(0.4, Math.abs(getRate()) || 1);

  const toForward = () => {
    dir = 1;
    mode = 'fwd';
    v.playbackRate = rate();
    v.play().catch(() => undefined);
  };

  const startManualRewind = () => {
    mode = 'manual';
    v.pause();
    lastTs = 0;
    const step = (ts: number) => {
      if (mode !== 'manual') return;
      const dt = lastTs ? Math.min(0.1, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      const next = Math.max(0, v.currentTime - dt * rate());
      if (next !== v.currentTime) v.currentTime = next;
      if (next <= 0.02) {
        toForward();
        return;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };

  const flipBack = () => {
    dir = -1;
    // probe: does this browser actually play media backwards?
    v.playbackRate = -rate();
    v.play().catch(() => undefined);
    const t0 = v.currentTime;
    window.clearTimeout(probeTimer);
    probeTimer = window.setTimeout(() => {
      if (dir !== -1) return;
      if (v.currentTime < t0 - 0.02) {
        mode = 'neg'; // native reverse works
      } else {
        startManualRewind();
      }
    }, 350);
  };

  const onTime = () => {
    const dur = v.duration;
    if (!Number.isFinite(dur) || dur <= 0) return;
    const eps = Math.min(0.35, rate() * 0.22);
    if (dir === 1 && v.currentTime >= dur - eps) {
      flipBack();
    } else if (dir === -1 && mode === 'neg' && v.currentTime <= eps) {
      toForward();
    }
  };

  const onEnded = () => {
    if (dir === 1) flipBack();
    else toForward();
  };

  v.addEventListener('timeupdate', onTime);
  v.addEventListener('ended', onEnded);
  v.loop = false;

  return {
    dir: () => dir,
    dispose: () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(probeTimer);
      v.removeEventListener('timeupdate', onTime);
      v.removeEventListener('ended', onEnded);
    },
  };
}
