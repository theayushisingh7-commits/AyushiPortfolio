import { useState } from 'react';
import { Database, Binary, Table, Cloud, Code2, Brain, Globe, type LucideIcon } from 'lucide-react';
import { useSceneTimeline } from '@/hooks/useSceneTimeline';
import { SceneShell } from './SceneShell';
import { skills } from '@/config/content';
import { SceneHeading } from './SceneHeading';

const SCENE_INDEX = 2;

const ICONS: Record<string, LucideIcon> = {
  database: Database,
  binary: Binary,
  table: Table,
  cloud: Cloud,
  code: Code2,
  brain: Brain,
  globe: Globe,
};

// Skills live in a real CSS grid (below) — equal-width paper cards in two
// tidy columns, instead of absolutely-positioned pills at hand-tuned %
// coordinates whose labels truncated and whose popovers ran off-screen.

export function Skills() {
  const [expanded, setExpanded] = useState<number | null>(null);

  const innerRef = useSceneTimeline(SCENE_INDEX, (tl, root) => {
    const tags = root.querySelectorAll<HTMLElement>('[data-skill]');
    tl.fromTo(
      root.querySelector('[data-el="heading"]'),
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 0.16, ease: 'power3.out' },
      0.04,
    ).fromTo(
      root.querySelector('[data-el="sub"]'),
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' },
      0.12,
    );
    // tags appear one after another through dwell
    tags.forEach((tag, i) => {
      tl.fromTo(
        tag,
        { opacity: 0, y: 30, rotate: -4 },
        { opacity: 1, y: 0, rotate: 0, duration: 0.1, ease: 'power2.out' },
        0.2 + i * 0.09,
      );
    });
  });

  return (
    <SceneShell index={SCENE_INDEX}>
      <div ref={innerRef} className="absolute inset-0">
        {/* Heading is vertically centred (centreY) and the grid occupies
            the same centred band (top/bottom 12%): heading centre-line ==
            grid centre-line, same height zone, no overlap (grid pushed to
            the right of the heading's column). */}
        <SceneHeading
          eyebrow="Station 03 — Sunlit Meadow"
          title="Skills"
          sub="The things I picked up along the way"
          accent="half toolbox, half treasure chest"
          width="min(500px,36vw)"
          centerY
          scrim="light"
          tone="dark"
        />

        {/* One tidy grid in the right-hand area (same zone as before).
            Cards are equal-width paper tickets — matching the boarding-pass /
            postcard paper used across the journey — and details expand
            INSIDE the card, so nothing can overflow or overlap a neighbour. */}
        <div
          className="no-scrollbar absolute bottom-[12%] left-[50%] right-[4%] top-[12%] grid grid-cols-2 content-center gap-4 overflow-y-auto pr-1"
          data-lenis-prevent
          role="list"
          aria-label="Skill categories"
        >
          {skills.map((skill, i) => {
            const Icon = ICONS[skill.icon] ?? Code2;
            const isOpen = expanded === i;
            return (
              <div
                key={skill.name}
                data-skill
                role="listitem"
                className="min-w-0"
                // hover opens, leaving the whole card ( incl. its expanded
                // panel, which lives inside this wrapper) closes it again
                onMouseEnter={() => setExpanded(i)}
                onMouseLeave={() => setExpanded((prev) => (prev === i ? null : prev))}
              >
                <div
                  className="overflow-hidden rounded-xl border transition-shadow"
                  style={{
                    borderColor: 'rgba(59,42,42,0.28)',
                    background: 'linear-gradient(160deg, #f6ecd4, #e9d8b4)',
                    color: '#3b2a2a',
                    boxShadow: isOpen
                      ? '0 18px 44px rgba(0,0,0,0.45)'
                      : '0 8px 22px rgba(0,0,0,0.28)',
                  }}
                >
                  <button
                    onClick={() => setExpanded(isOpen ? null : i)}
                    className="flex w-full items-center gap-3 px-4 py-3.5 text-left"
                    aria-expanded={isOpen}
                  >
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                      style={{ background: 'rgba(242,153,74,0.22)', color: '#9a5518' }}
                    >
                      <Icon size={18} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-[15px] font-bold leading-tight">
                        {skill.name}
                      </span>
                      <span className="block font-mono text-[10px] uppercase tracking-widest opacity-60">
                        {skill.years} yrs · {skill.projects} projects
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="shrink-0 text-sm opacity-60 transition-transform duration-300"
                      style={{ transform: isOpen ? 'rotate(180deg)' : 'none' }}
                    >
                      ⌄
                    </span>
                  </button>

                  {isOpen && (
                    <div
                      className="border-t border-dashed border-[#3b2a2a33] px-4 pb-4 pt-3"
                      style={{ animation: 'tag-pop 0.3s cubic-bezier(0.22,1,0.36,1)' }}
                      role="region"
                      aria-label={`${skill.name} details`}
                    >
                      <p className="text-[13px] leading-relaxed opacity-90">{skill.description}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {skill.tools.map((t) => (
                          <span
                            key={t}
                            className="rounded-full border border-[#3b2a2a2e] bg-white/40 px-2.5 py-0.5 font-mono text-[11px]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                      <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-[#3b2a2a1a]">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(100, skill.years * 12)}%`,
                            background: '#F2994A',
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </SceneShell>
  );
}
