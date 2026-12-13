import { useEffect, useRef, type ReactNode } from 'react';
import { useJourneyStore } from '@/state/useJourneyStore';
import { sceneSignal } from '@/engine/sceneSignal';
import { progressRef } from './progressRef';
import { SCENES } from '@/config/scenes.config';
import { PALETTES } from '@/config/tokens';

interface Props {
  index: number;
  children: ReactNode;
  className?: string;
}

/**
 * Wraps one scene's content (L5). Each frame it reads the journey store,
 * computes the opacity envelope + local progress via sceneSignal, writes
 * them to the DOM imperatively, and notifies the scene's timeline hook.
 */
export function SceneShell({ index, children, className = '' }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const idx = index;
  const sceneId = SCENES[idx]?.id;
  const pal = sceneId ? PALETTES[sceneId] : undefined;

  // palette CSS vars transition at peak darkness — set them here
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || !pal) return;
    el.style.setProperty('--c-text', pal.text);
    el.style.setProperty('--c-accent', pal.accent);
    el.style.setProperty('--c-light', pal.light);
  }, [pal]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const st = useJourneyStore.getState();
      const sig = sceneSignal(st.segment, idx);
      el.style.opacity = sig.opacity.toFixed(3);
      el.style.visibility = sig.opacity > 0.01 ? 'visible' : 'hidden';
      if (sig.active !== (el.dataset.active === 'true')) {
        el.dataset.active = String(sig.active);
        el.inert = !sig.active;
        el.setAttribute('aria-hidden', String(!sig.active));
      }
      // expose progress for scene timelines via a custom event-free ref map
      progressRef.set(idx, sig.progress);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [idx]);

  return (
    <div
      ref={wrapRef}
      data-scene={sceneId}
      className={`absolute inset-0 ${className}`}
      style={{ opacity: 0, color: 'var(--c-text, #fff)' }}
      aria-hidden="true"
    >
      {/* THE one scrim system for every scene — a single left→right wash
          (where all copy lives) + one gentle bottom fade for badges/footers.
          No radial blobs, no per-scene one-off gradients: headings, body
          copy and footers all sit on this same, predictable darkening.
          Skills (bright meadow, dark text) gets the same wash in cream. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={
          sceneId === 'skills'
            ? {
                background:
                  'linear-gradient(90deg, rgba(255,250,235,0.82) 0%, rgba(255,250,235,0.48) 44%, rgba(255,250,235,0.14) 74%, rgba(255,250,235,0.26) 100%)',
              }
            : {
                background:
                  'linear-gradient(90deg, rgba(5,6,11,0.66) 0%, rgba(5,6,11,0.44) 46%, rgba(5,6,11,0.20) 74%, rgba(5,6,11,0.30) 100%), linear-gradient(180deg, transparent 64%, rgba(5,6,11,0.42) 100%)',
              }
        }
      />
      {children}
    </div>
  );
}
