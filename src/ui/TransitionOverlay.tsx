import { useEffect, useRef } from 'react';
import { useJourneyStore } from '@/state/useJourneyStore';
import { SCENES } from '@/config/scenes.config';

const TUNNEL_CLIPS = ['/media/video/tunnel-1.mp4', '/media/video/tunnel-2.mp4', '/media/video/tunnel-3.mp4'];

/**
 * Tunnel transition overlay (L8). Driven imperatively each frame from the
 * store's segment: darkness rises 15-45%, swaps at 50%, falls 50-85%, with
 * a brief exit bloom. Includes procedural light strips + optional tunnel clip.
 */
export function TransitionOverlay() {
  const darkRef = useRef<HTMLDivElement>(null);
  const stripsRef = useRef<HTMLDivElement>(null);
  const bloomRef = useRef<HTMLDivElement>(null);
  const clipRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const fastRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const st = useJourneyStore.getState();
      const seg = st.segment;

      // fast-travel overlay opacity from store.fastTravelP (fade in/out edges)
      if (fastRef.current) {
        const p = st.phase === 'fast-travel' ? st.fastTravelP : 0;
        const op = p <= 0 ? 0 : p >= 1 ? 0 : p < 0.2 ? p / 0.2 : p > 0.8 ? (1 - p) / 0.2 : 1;
        fastRef.current.style.opacity = op.toFixed(3);
      }

      // ---- scroll-driven tunnel ----
      let dark = 0;
      let strips = 0;
      let bloom = 0;
      let clipOpacity = 0;
      if (seg?.type === 'transition') {
        const tp = seg.progress;
        // darkness: 0->1 over 15%-45%, hold, 1->0 over 50%-85%
        if (tp < 0.15) dark = 0;
        else if (tp < 0.45) dark = (tp - 0.15) / 0.3;
        else if (tp <= 0.5) dark = 1;
        else if (tp < 0.85) dark = 1 - (tp - 0.5) / 0.35;
        else dark = 0;
        // strips strongest mid-darkness
        strips = tp > 0.15 && tp < 0.85 ? Math.sin(Math.min(1, (tp - 0.15) / 0.7) * Math.PI) : 0;
        // bloom: brief bright flash after exit starts
        bloom = tp > 0.55 && tp < 0.8 ? Math.sin(((tp - 0.55) / 0.25) * Math.PI) * 0.35 : 0;
        // tunnel clip fades in 20-45%, out 50-75%
        const clipK = tp < 0.2 ? 0 : tp < 0.45 ? (tp - 0.2) / 0.25 : tp < 0.5 ? 1 : tp < 0.75 ? 1 - (tp - 0.5) / 0.25 : 0;
        clipOpacity = dark * clipK;
      }

      if (darkRef.current) darkRef.current.style.opacity = dark.toFixed(3);
      if (stripsRef.current) {
        stripsRef.current.style.opacity = (strips * 0.9).toFixed(3);
        // speed of strips ~4Hz feel via CSS animation-play-state
        stripsRef.current.style.animationPlayState = strips > 0.02 ? 'running' : 'paused';
      }
      if (bloomRef.current) bloomRef.current.style.opacity = bloom.toFixed(3);

      // pick tunnel clip by destination scene
      if (seg?.type === 'transition') {
        const dest = SCENES[Math.min(seg.index + 1, SCENES.length - 1)];
        const clipName = dest.transitionOut?.clip ?? TUNNEL_CLIPS[seg.index % TUNNEL_CLIPS.length];
        clipRefs.current.forEach((v, i) => {
          if (!v) return;
          const isThis = TUNNEL_CLIPS[i] === clipName || clipName.endsWith(`tunnel-${i + 1}.mp4`);
          v.style.opacity = isThis ? clipOpacity.toFixed(3) : '0';
          if (isThis && clipOpacity > 0.01 && v.paused) v.play().catch(() => undefined);
        });
      } else {
        clipRefs.current.forEach((v) => {
          if (v) v.style.opacity = '0';
        });
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 z-[70]" aria-hidden="true">
      {/* procedural light strips */}
      <div ref={stripsRef} className="absolute inset-0 overflow-hidden opacity-0">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="absolute left-0 w-full"
            style={{
              top: `${18 + i * 20}%`,
              height: '3px',
              background: 'linear-gradient(90deg, transparent, rgba(255,220,160,0.8), transparent)',
              animation: `tunnel-strip ${0.22 + i * 0.03}s linear infinite`,
              animationDelay: `${i * 0.05}s`,
              filter: 'blur(1px)',
            }}
          />
        ))}
      </div>

      {/* optional tunnel clips */}
      {TUNNEL_CLIPS.map((src, i) => (
        <video
          key={src}
          ref={(el) => {
            clipRefs.current[i] = el;
          }}
          src={src}
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ opacity: 0, mixBlendMode: 'screen' }}
        />
      ))}

      {/* darkness */}
      <div ref={darkRef} className="absolute inset-0 bg-black" style={{ opacity: 0 }} />
      {/* exit bloom */}
      <div ref={bloomRef} className="absolute inset-0 bg-white" style={{ opacity: 0 }} />
      {/* fast travel overlay: black + moving strips */}
      <div
        ref={fastRef}
        className="absolute inset-0 overflow-hidden"
        style={{ opacity: 0, background: '#000' }}
      >
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="absolute left-0 w-full"
            style={{
              top: `${25 + i * 25}%`,
              height: '4px',
              background: 'linear-gradient(90deg, transparent, rgba(255,220,160,0.9), transparent)',
              animation: 'tunnel-strip 0.18s linear infinite',
              animationDelay: `${i * 0.06}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
