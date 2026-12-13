import { useEffect, useRef } from 'react';
import { useJourneyStore } from '@/state/useJourneyStore';
import { SCENES } from '@/config/scenes.config';

/**
 * L7 film grain + vignette. Grain is a tiled noise WebP stepped at ~12fps;
 * vignette strength follows the active scene's grade.vignette.
 */
export function GrainVignette() {
  const vigRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    let last = 0;
    const tick = (ts: number) => {
      raf = requestAnimationFrame(tick);
      if (ts - last < 120 || !vigRef.current) return;
      last = ts;
      const st = useJourneyStore.getState();
      const seg = st.segment;
      if (!seg) return;
      const idx = seg.type === 'intro' ? 0 : Math.max(0, Math.min(seg.index, SCENES.length - 1));
      const scene = SCENES[idx];
      let strength = scene.grade.vignette;
      if (seg.type === 'transition') {
        const tp = seg.progress;
        // vignette peaks at tunnel darkness
        strength = Math.min(0.7, strength + Math.sin(tp * Math.PI) * 0.25);
      }
      vigRef.current.style.opacity = String(strength);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <div
        ref={vigRef}
        className="absolute inset-0"
        style={{
          // wide, soft falloff — starts further out so no ellipse edge is visible
          background:
            'radial-gradient(ellipse at center, transparent 62%, rgba(0,0,0,0.38) 100%)',
          opacity: 0.4,
        }}
      />
      <div
        className="absolute inset-[-60px] opacity-[0.08] mix-blend-overlay"
        style={{
          backgroundImage: 'url(/media/interior/grain.webp)',
          backgroundRepeat: 'repeat',
          animation: 'grain-jitter 0.4s steps(12) infinite',
        }}
      />
    </div>
  );
}
