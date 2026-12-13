import { useEffect, useRef } from 'react';
import { useJourneyStore } from '@/state/useJourneyStore';
import { SCENES } from '@/config/scenes.config';
import { PALETTES } from '@/config/tokens';

/**
 * L1 atmosphere: per-scene color tint (blend mode) + haze gradient.
 * Crossfades inside the tunnel by lerping between palettes at 50%.
 */
export function Atmosphere() {
  const tintRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const st = useJourneyStore.getState();
      const seg = st.segment;
      if (!seg) return;

      const idx = seg.type === 'intro' ? 0 : Math.max(0, seg.index);
      const j =
        seg.type === 'transition'
          ? seg.index === -1
            ? 0
            : Math.min(seg.index + 1, SCENES.length - 1)
          : idx;
      // opacity of 'to' palette ramps 40%->60% of the transition
      const mix =
        seg.type === 'transition'
          ? seg.progress < 0.4
            ? 0
            : seg.progress > 0.6
              ? 1
              : (seg.progress - 0.4) / 0.2
          : 0;

      const a = SCENES[idx];
      const b = SCENES[j];
      const pa = PALETTES[a.id];
      const pb = PALETTES[b.id];

      const hexLerp = (c1: string, c2: string, t: number) => {
        const n1 = parseInt(c1.slice(1), 16);
        const n2 = parseInt(c2.slice(1), 16);
        const r = Math.round(((n1 >> 16) & 255) + (((n2 >> 16) & 255) - ((n1 >> 16) & 255)) * t);
        const g = Math.round(((n1 >> 8) & 255) + (((n2 >> 8) & 255) - ((n1 >> 8) & 255)) * t);
        const bl = Math.round((n1 & 255) + ((n2 & 255) - (n1 & 255)) * t);
        return `rgb(${r},${g},${bl})`;
      };

      if (tintRef.current) {
        const el = tintRef.current;
        // flat solid tint (was a vertical mid→shadow gradient — one of the
        // stacked directions that made scenes look muddy/mismatched)
        el.style.background = hexLerp(pa.mid, pb.mid, mix);
        el.style.opacity = String(lerpN(a.grade.tintOpacity, b.grade.tintOpacity, mix));
        el.style.mixBlendMode = mix > 0.5 ? b.grade.blend : a.grade.blend;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {/* haze radial removed — the only gradients left in a scene frame are
          SceneShell's wash (L5) and the film vignette (L7) */}
      <div ref={tintRef} className="absolute inset-0" style={{ opacity: 0.1 }} />
    </div>
  );
}

const lerpN = (a: number, b: number, t: number) => a + (b - a) * t;
