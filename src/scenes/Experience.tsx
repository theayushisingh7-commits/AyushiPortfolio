import { useEffect, useRef } from 'react';
import { useSceneTimeline } from '@/hooks/useSceneTimeline';
import { SceneShell } from './SceneShell';
import { progressRef } from './progressRef';
import { experience, type ExperienceItem } from '@/config/content';
import { SceneHeading } from './SceneHeading';

const SCENE_INDEX = 3;
const N = experience.length;
/** filmstrip position (in "stop" units) for a given scene progress.
    START is deliberately after the subheading finishes (0.30) AND after
    the cards themselves have faded in (0.32–0.42): the cards must not be
    visible at all before the subheading, let alone moving. */
const START = 0.44;
const END = 0.82;
const STEP_VW = 36; // card 34vw + 2vw gap

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};

/**
 * Experience as a horizontal filmstrip: the stops slide past like stations
 * outside a train window. Scroll progress glides the strip; the centered
 * card is the "current stop" and neighbours recede.
 */
export function Experience() {
  const innerRef = useSceneTimeline(SCENE_INDEX, (tl, root) => {
    const q = (s: string) => root.querySelector(s) as HTMLElement;
    tl.fromTo(
      q('[data-el="heading"]'),
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 0.16, ease: 'power3.out' },
      0.03,
    ).fromTo(
      q('[data-el="sub"]'),
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' },
      0.18, // fully visible by 0.30
    ).fromTo(
      // cards only appear AFTER the subheading is fully visible — the
      // whole filmstrip viewport stays at opacity 0 until 0.32
      q('[data-el="cards"]'),
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.1, ease: 'power2.out' },
      0.32,
    );
  });

  useFilmstripDriver(SCENE_INDEX, innerRef);

  return (
    <SceneShell index={SCENE_INDEX}>
      <div ref={innerRef} className="absolute inset-0">
        {/* centred horizontally so the heading sits on the same axis as the
            filmstrip cards travelling beneath it */}
        <SceneHeading
          eyebrow="Station 04 — Forest Canopy"
          title="Experience"
          sub="Seasoned stops — internships, ambassadorships and a degree still in progress"
          accent="every stop taught me something new"
          top="8%"
          width="min(760px,64vw)"
          align="center"
        />

        {/* filmstrip viewport */}
        <div data-el="cards" className="pointer-events-none absolute bottom-[6%] left-[8%] right-[8%] top-[43%] overflow-hidden">
          {/* edge fades */}
          <div
            className="absolute inset-y-0 left-0 z-10 w-[12%]"
            style={{ background: 'linear-gradient(90deg, rgba(6,8,6,0.85), transparent)' }}
          />
          <div
            className="absolute inset-y-0 right-0 z-10 w-[12%]"
            style={{ background: 'linear-gradient(270deg, rgba(6,8,6,0.85), transparent)' }}
          />

          <div data-strip className="flex h-full items-center gap-[2vw] will-change-transform"
            style={{ paddingLeft: 'calc(50vw - 17vw)', paddingRight: 'calc(50vw - 17vw)' }}
          >
            {experience.map((item, i) => (
              <StationCard key={item.company + item.start} item={item} index={i} />
            ))}
          </div>
        </div>
      </div>
    </SceneShell>
  );
}

/** Drives the filmstrip position + per-card depth from scroll progress. */
function useFilmstripDriver(index: number, rootRef: React.RefObject<HTMLDivElement | null>) {
  const raf = useRef(0);
  useEffect(() => {
    const tick = () => {
      raf.current = requestAnimationFrame(tick);
      const p = progressRef.get(index);
      const root = rootRef.current;
      if (p === undefined || !root) return;

      const strip = root.querySelector<HTMLElement>('[data-strip]');
      if (!strip) return;
      const cards = strip.querySelectorAll<HTMLElement>('[data-station]');

      // continuous "current stop" position 0..N-1
      const head = smooth(clamp01((p - START) / (END - START))) * (N - 1);
      strip.style.transform = `translateX(${-head * STEP_VW}vw)`;

      cards.forEach((card, i) => {
        const dist = Math.abs(i - head);
        const scale = 1 - Math.min(0.18, dist * 0.07);
        const opacity = clamp01(1 - dist * 0.3);
        card.style.transform = `scale(${scale.toFixed(3)})`;
        card.style.opacity = opacity.toFixed(3);
        card.style.zIndex = String(Math.round(20 - dist * 4));
        card.style.borderColor =
          dist < 0.5 ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.14)';
        card.style.boxShadow =
          dist < 0.5
            ? '0 20px 60px rgba(0,0,0,0.6), 0 0 40px rgba(255,220,160,0.1)'
            : '0 12px 40px rgba(0,0,0,0.4)';
      });
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [index, rootRef]);
}

function StationCard({ item, index }: { item: ExperienceItem; index: number }) {
  return (
    <article
      data-station={index}
      className="no-scrollbar h-full w-[34vw] shrink-0 overflow-y-auto rounded-2xl border p-6 backdrop-blur-xl will-change-transform"
      style={{
        borderColor: 'rgba(255,255,255,0.14)',
        background: 'rgba(8,14,10,0.6)',
        backdropFilter: 'blur(16px)',
        boxShadow: '0 12px 40px rgba(0,0,0,0.4)',
      }}
    >
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-display text-3d min-w-0 break-words text-2xl">{item.role}</h3>
        <span className="shrink-0 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest"
          style={{ borderColor: 'rgba(255,255,255,0.2)', color: 'var(--c-accent)' }}
        >
          {item.start} — {item.end}
        </span>
      </div>
      <p className="mt-1.5 text-sm font-medium" style={{ color: 'var(--c-accent)' }}>
        {item.company}
        {item.location ? <span className="opacity-70"> · {item.location}</span> : null}
      </p>
      <ul className="mt-4 space-y-2 text-sm opacity-85">
        {item.bullets.map((b) => (
          <li key={b} className="flex gap-2 break-words">
            <span style={{ color: 'var(--c-accent)' }}>—</span>
            {b}
          </li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap gap-1.5">
        {item.tech.map((t) => (
          <span
            key={t}
            className="rounded-full border px-2.5 py-0.5 font-mono text-[11px]"
            style={{ borderColor: 'rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.07)' }}
          >
            {t}
          </span>
        ))}
      </div>
    </article>
  );
}
