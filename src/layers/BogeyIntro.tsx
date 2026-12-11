import { useEffect, useRef } from 'react';
import { useJourneyStore } from '@/state/useJourneyStore';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Cinematic opening for the Home scene (index 0), driven by scene progress:
 *  p 0.00-0.30  inside the bogey — dark interior, lights streaking past
 *  p 0.30-0.50  a window fades in — the station comes into view through it
 *  p 0.50-0.82  the window expands to fullscreen (camera pushes through)
 *  p 0.82+      gone — fullscreen scenery + floating text
 *
 * The bogey overlay is one div clipped with an evenodd polygon so the
 * window is a genuine hole — the home video shows through untouched.
 */
export function BogeyIntro() {
  const bogeyRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const st = useJourneyStore.getState();
      const seg = st.segment;
      const inHome = seg?.type === 'scene' && seg.index === 0;
      const p = inHome ? seg.progress : 1; // anywhere else = finished

      // window rect in % — starts centered ~62%x54%, expands to fullscreen
      const winIn = smooth(0.3, 0.52, p); // window appears
      const zoom = smooth(0.5, 0.84, p); // expands to fullscreen
      const cx = 50;
      const cy = 50;
      const w0 = 62, h0 = 54;
      // hole grows from a point -> window size -> fullscreen
      const w = lerp(lerp(0.5, w0, winIn), 100, zoom);
      const h = lerp(lerp(0.5, h0, winIn), 100, zoom);
      const left = cx - w / 2;
      const top = cy - h / 2;
      const right = cx + w / 2;
      const bottom = cy + h / 2;

      const bogeyOp = 1 - smooth(0.6, 0.86, p);
      const frameOp = winIn * (1 - smooth(0.58, 0.8, p));

      const bogey = bogeyRef.current;
      if (bogey) {
        bogey.style.opacity = bogeyOp.toFixed(3);
        bogey.style.visibility = bogeyOp > 0.01 ? 'visible' : 'hidden';
        bogey.style.clipPath = `polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, ${left}% ${top}%, ${right}% ${top}%, ${right}% ${bottom}%, ${left}% ${bottom}%, ${left}% ${top}%)`;
      }
      const frame = frameRef.current;
      if (frame) {
        frame.style.opacity = frameOp.toFixed(3);
        frame.style.visibility = frameOp > 0.01 ? 'visible' : 'hidden';
        frame.style.left = `${left}%`;
        frame.style.top = `${top}%`;
        frame.style.width = `${w}%`;
        frame.style.height = `${h}%`;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <>
      {/* bogey interior — clipped around the window hole */}
      <div
        ref={bogeyRef}
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{ opacity: 0, visibility: 'hidden' }}
      >
        {/* cabin gradient: dark ceiling -> warmer floor */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #0b0e16 0%, #141a26 45%, #1d1712 78%, #120d09 100%)',
          }}
        />
        {/* passing light streaks — the train moving */}
        <div className="bogey-streaks absolute inset-0" />
        {/* faint ceiling light strip */}
        <div
          className="absolute left-1/2 top-[6%] h-[3px] w-[38%] -translate-x-1/2 rounded-full"
          style={{
            background:
              'linear-gradient(90deg, transparent, rgba(220,230,255,0.35), transparent)',
            filter: 'blur(1px)',
          }}
        />
        {/* window-seat silhouette along the bottom */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[16%]"
          style={{
            background:
              'linear-gradient(180deg, transparent, rgba(8,6,10,0.85) 60%, #050409 100%)',
          }}
        />
      </div>

      {/* window frame — appears while arriving, expands then fades */}
      <div
        ref={frameRef}
        className="pointer-events-none absolute"
        aria-hidden="true"
        style={{
          opacity: 0,
          visibility: 'hidden',
          border: 'clamp(6px, 0.9vw, 14px) solid #33241a',
          borderRadius: '6px',
          boxShadow:
            'inset 0 0 0 3px rgba(154,116,64,0.55), inset 0 0 24px rgba(0,0,0,0.5), 0 0 60px rgba(0,0,0,0.55)',
        }}
      />
    </>
  );
}
