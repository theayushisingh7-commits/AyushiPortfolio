import { useEffect, useRef } from 'react';
import { useJourneyStore } from '@/state/useJourneyStore';
import { SCENES } from '@/config/scenes.config';
import { PALETTES } from '@/config/tokens';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * The window-zoom transition shown between every segment change.
 * First half: the view shrinks into a rounded "window" while the
 * surroundings fall away to the destination palette. At the midpoint the
 * videos crossfade inside the small window. Second half: the window grows
 * back to fullscreen, revealing the next scene.
 *
 * Pure DOM + clip-path — no extra video, canvas, blur or GSAP, so it costs
 * almost nothing per frame. The overlay is opaque everywhere outside the
 * window: there is never a blank frame.
 */
export function WindowTransition() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const st = useJourneyStore.getState();
      const seg = st.segment;
      const overlay = overlayRef.current;
      const frame = frameRef.current;
      const caption = captionRef.current;
      if (!overlay || !frame || !caption) return;

      if (!seg || seg.type !== 'transition') {
        overlay.style.visibility = 'hidden';
        frame.style.visibility = 'hidden';
        caption.style.visibility = 'hidden';
        return;
      }

      overlay.style.visibility = 'visible';
      frame.style.visibility = 'visible';
      caption.style.visibility = 'visible';

      const tp = seg.progress;
      const destIndex = Math.min(Math.max(seg.index + 1, 0), SCENES.length - 1);
      const dest = SCENES[destIndex];
      const pal = PALETTES[dest.id];
      const accent = pal.accent;

      if (st.reducedMotion) {
        // gentle fade only — no zoom
        overlay.style.clipPath = 'none';
        overlay.style.opacity = String(Math.sin(tp * Math.PI) * 0.92);
        frame.style.opacity = '0';
        caption.style.opacity = '0';
        return;
      }

      // window size: 100% -> ~17% -> 100% (zoom out, then zoom in).
      // square hole so it truly covers the screen at the endpoints —
      // a non-square hole leaves dark bars flashing at start/end
      const k = tp < 0.5 ? smooth(tp / 0.5) : 1 - smooth((tp - 0.5) / 0.5);
      const size = lerp(100, 17, k);
      const half = size / 2;
      const left = 50 - half;
      const top = 50 - half;
      const right = left + size;
      const bottom = top + size;

      overlay.style.clipPath = `polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, ${left}% ${top}%, ${right}% ${top}%, ${right}% ${bottom}%, ${left}% ${bottom}%, ${left}% ${top}%)`;
      overlay.style.opacity = '1';

      // frame border tracks the window; strongest mid-transition
      frame.style.left = `${left}%`;
      frame.style.top = `${top}%`;
      frame.style.width = `${size}%`;
      frame.style.height = `${size}%`;
      const frameOp = Math.sin(tp * Math.PI);
      frame.style.opacity = frameOp.toFixed(3);
      frame.style.borderColor = accent;
      frame.style.boxShadow = `0 0 0 1px ${accent}66, 0 0 60px ${accent}33, inset 0 0 80px rgba(0,0,0,0.35)`;

      // small "next stop" caption during the small-window phase
      const capOp = tp > 0.4 && tp < 0.88 ? Math.min(1, (tp - 0.4) / 0.08, (0.88 - tp) / 0.1) : 0;
      caption.style.opacity = capOp.toFixed(3);
      caption.textContent =
        seg.index === -1 ? `Now arriving — ${dest.stationName}` : `Next stop — ${dest.stationName}`;
      caption.style.color = pal.light;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 z-[70]" aria-hidden="true">
      {/* surround: destination-tinted gradient with a hole for the window */}
      <div
        ref={overlayRef}
        className="absolute inset-0"
        style={{
          visibility: 'hidden',
          // flat near-black surround (was a radial tint hardcoded to Home's
          // palette on EVERY transition, whatever the destination was)
          background: 'linear-gradient(180deg, #05060c 0%, #04050a 100%)',
        }}
      />
      {/* window frame */}
      <div
        ref={frameRef}
        className="absolute"
        style={{
          visibility: 'hidden',
          opacity: 0,
          border: '2px solid',
          borderRadius: '1.4vmin',
        }}
      />
      {/* caption */}
      <div
        ref={captionRef}
        className="absolute bottom-[9%] left-1/2 -translate-x-1/2 text-center font-mono text-[11px] uppercase tracking-[0.5em]"
        style={{ visibility: 'hidden', opacity: 0 }}
      />
    </div>
  );
}
