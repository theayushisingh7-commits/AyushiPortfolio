import { useEffect, useRef } from 'react';
import { useSceneTimeline } from '@/hooks/useSceneTimeline';
import { SceneShell } from './SceneShell';
import { progressRef } from './progressRef';
import { experience, type ExperienceItem } from '@/config/content';

const SCENE_INDEX = 3;

/**
 * Station board cards. Scroll progress selects the active station: cards
 * slide in from right, previous ones shrink into chips along the bottom.
 */
export function Experience() {
  const innerRef = useSceneTimeline(SCENE_INDEX, (tl, root) => {
    const q = (s: string) => root.querySelector(s) as HTMLElement;
    tl.fromTo(
      q('[data-el="heading"]'),
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 0.16, ease: 'power3.out' },
      0.03,
    );
    // cards staggered entrance; scroll then "selects" via a separate rAF below
    const cards = root.querySelectorAll<HTMLElement>('[data-station]');
    cards.forEach((card, i) => {
      tl.fromTo(
        card,
        { opacity: 0, x: 120 },
        { opacity: 1, x: 0, duration: 0.14, ease: 'power3.out' },
        0.15 + i * 0.12,
      );
    });
  });

  // scroll-selected active station: drive card positions from progress
  useSceneActiveDriver(SCENE_INDEX, innerRef);

  return (
    <SceneShell index={SCENE_INDEX}>
      <div ref={innerRef} className="absolute inset-0">
        <div className="absolute left-[5%] top-[10%]">
          <h2
            data-el="heading"
            className="font-display text-3d-light text-[clamp(2.5rem,6vw,5rem)] leading-none"
            style={{ letterSpacing: '-0.01em', textShadow: '0 2px 24px rgba(0,0,0,0.6)' }}
          >
            Experience
          </h2>
        </div>

        <div className="absolute right-[5%] top-[18%] flex w-[46%] flex-col gap-[calc(var(--u)*1.5)]">
          {experience.map((item, i) => (
            <StationCard key={item.company + item.start} item={item} index={i} />
          ))}
        </div>

        {/* timeline chips */}
        <div className="absolute bottom-[8%] left-1/2 flex -translate-x-1/2 gap-2" data-chips>
          {experience.map((item, i) => (
            <span
              key={i}
              data-chip={i}
              className="rounded-full border px-4 py-1.5 font-mono text-[11px] uppercase tracking-widest transition-all duration-300"
              style={{
                borderColor: 'rgba(255,255,255,0.2)',
                background: 'rgba(255,255,255,0.06)',
                backdropFilter: 'blur(10px)',
              }}
            >
              {item.company}
            </span>
          ))}
        </div>
      </div>
    </SceneShell>
  );
}

function useSceneActiveDriver(index: number, rootRef: React.RefObject<HTMLDivElement | null>) {
  const raf = useRef(0);
  useEffect(() => {
    const tick = () => {
      raf.current = requestAnimationFrame(tick);
      const p = progressRef.get(index) ?? 0;
      const root = rootRef.current;
      if (!root) return;
      const n = experience.length;
      // active index sweeps 0..n-1 across dwell (15%..85%)
      const dwell = Math.min(0.999, Math.max(0, (p - 0.15) / 0.7));
      const active = Math.min(n - 1, Math.floor(dwell * n));
      const cards = root.querySelectorAll<HTMLElement>('[data-station]');
      const chips = root.querySelectorAll<HTMLElement>('[data-chip]');
      cards.forEach((card, i) => {
        const rel = i - active;
        let x = 0;
        let scale = 1;
        let opacity = 1;
        if (rel > 0) {
          x = rel * 60; // upcoming cards to the right
          opacity = Math.max(0.15, 1 - rel * 0.3);
        } else if (rel < 0) {
          x = rel * 30; // past cards drift left, shrink
          scale = Math.max(0.55, 1 + rel * 0.12);
          opacity = Math.max(0.25, 1 + rel * 0.25);
        }
        card.style.transform = `translateX(${x}%) scale(${scale})`;
        card.style.opacity = String(opacity);
        card.style.zIndex = String(10 + (rel === 0 ? 5 : -Math.abs(rel)));
      });
      chips.forEach((chip, i) => {
        const on = i === active;
        chip.style.background = on ? 'var(--c-accent, #E8A24A)' : 'rgba(255,255,255,0.06)';
        chip.style.color = on ? '#1a120c' : 'rgba(255,255,255,0.75)';
        chip.style.borderColor = on ? 'transparent' : 'rgba(255,255,255,0.2)';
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
      className="rounded-2xl border p-6 backdrop-blur-xl transition-transform duration-200 will-change-transform"
      style={{
        borderColor: 'rgba(255,255,255,0.16)',
        background: 'rgba(8,14,10,0.55)',
        backdropFilter: 'blur(16px)',
        boxShadow: '0 12px 40px rgba(0,0,0,0.45)',
        transformOrigin: 'right center',
      }}
    >
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="font-display text-3d text-2xl">{item.role}</h3>
        <span className="font-mono text-xs uppercase tracking-widest opacity-70">
          {item.start} — {item.end}
        </span>
      </div>
      <p className="mt-1 text-sm font-medium" style={{ color: 'var(--c-accent)' }}>
        {item.company}
        {item.location ? <span className="opacity-70"> · {item.location}</span> : null}
      </p>
      <ul className="mt-3 space-y-1.5 text-sm opacity-85">
        {item.bullets.map((b) => (
          <li key={b} className="flex gap-2">
            <span style={{ color: 'var(--c-accent)' }}>—</span>
            {b}
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap gap-1.5">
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
