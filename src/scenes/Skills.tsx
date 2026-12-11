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

// tidy 3x2 grid on the right half — no more scattered anchors
const GRID_POSITIONS = [
  { left: '52%', top: '30%' },
  { left: '68%', top: '30%' },
  { left: '84%', top: '30%' },
  { left: '52%', top: '55%' },
  { left: '68%', top: '55%' },
  { left: '84%', top: '55%' },
];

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
        <SceneHeading
          eyebrow="Station 03 — Sunlit Meadow"
          title="Skills"
          sub="The things I picked up along the way"
          accent="half toolbox, half treasure chest"
          top="10%"
          scrim="light"
          tone="dark"
        />

        {skills.map((skill, i) => {
          const Icon = ICONS[skill.icon] ?? Code2;
          const isOpen = expanded === i;
          return (
            <div
              key={skill.name}
              data-skill
              className="absolute"
              style={{ ...GRID_POSITIONS[i % GRID_POSITIONS.length], zIndex: isOpen ? 30 : 10 }}
            >
              <button
                onClick={() => setExpanded(isOpen ? null : i)}
                onMouseEnter={() => setExpanded(i)}
                className="flex items-center gap-2 rounded-2xl border px-5 py-3 backdrop-blur-xl transition-shadow"
                style={{
                  borderColor: 'rgba(50,40,20,0.35)',
                  background: 'rgba(255,252,240,0.55)',
                  backdropFilter: 'blur(14px)',
                  color: 'var(--c-text)',
                  boxShadow: isOpen ? '0 16px 48px rgba(0,0,0,0.5)' : '0 6px 20px rgba(0,0,0,0.3)',
                }}
                aria-expanded={isOpen}
              >
                <Icon size={18} style={{ color: 'var(--c-accent)' }} />
                <span className="max-w-[180px] truncate font-medium">{skill.name}</span>
              </button>

              {isOpen && (
                <div
                  className={`absolute top-full z-40 mt-3 w-[320px] rounded-2xl border p-5 backdrop-blur-xl ${i % 3 === 2 ? 'right-0' : 'left-0'}`}
                  style={{
                    borderColor: 'rgba(50,40,20,0.25)',
                    background: 'rgba(20,26,24,0.88)',
                    color: '#F6EBD0',
                    backdropFilter: 'blur(20px)',
                    animation: 'tag-pop 0.35s cubic-bezier(0.22,1,0.36,1)',
                  }}
                  role="dialog"
                  aria-label={`${skill.name} details`}
                >
                  <p className="text-sm leading-relaxed opacity-90">{skill.description}</p>
                  <div className="mt-3 flex gap-4 font-mono text-xs uppercase tracking-wider opacity-70">
                    <span>{skill.years} yrs</span>
                    <span>{skill.projects} projects</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {skill.tools.map((t) => (
                      <span
                        key={t}
                        className="rounded-full px-2.5 py-0.5 text-[11px]"
                        style={{ background: 'rgba(255,255,255,0.1)' }}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min(100, skill.years * 12)}%`,
                        background: 'var(--c-accent)',
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </SceneShell>
  );
}
