import { useEffect, useRef, useState } from 'react';
import { useSceneTimeline } from '@/hooks/useSceneTimeline';
import { SceneShell } from './SceneShell';
import { projects, type Project } from '@/config/content';
import { Modal } from '@/ui/Modal';
import { SceneHeading } from './SceneHeading';

const SCENE_INDEX = 4;
const FILTERS = ['All', 'Data', 'Web', 'ML'] as const;

export function Projects() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [open, setOpen] = useState<Project | null>(null);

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
      0.2,
    ).fromTo(
      q('[data-el="filters"]'),
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.1, ease: 'power2.out' },
      0.26,
    );
    root.querySelectorAll<HTMLElement>('[data-ticket]').forEach((t, i) => {
      tl.fromTo(
        t,
        { opacity: 0, y: 60, rotate: i % 2 ? 2 : -2 },
        { opacity: 1, y: 0, rotate: 0, duration: 0.14, ease: 'power3.out' },
        0.18 + i * 0.1,
      );
    });
  });

  const visible = projects.filter((p) => filter === 'All' || p.category === filter);

  return (
    <SceneShell index={SCENE_INDEX}>
      <div ref={innerRef} className="absolute inset-0">
        <SceneHeading
          eyebrow="Station 05 — Desert Dunes"
          title="Projects"
          sub="Three small machines I designed, built and shipped with my own hands"
          accent="small machines, big curiosities"
          top="8%"
        />

        <div data-el="filters" className="absolute right-[5%] top-[12%] flex gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="rounded-full border px-4 py-1.5 font-mono text-[11px] uppercase tracking-widest transition-colors"
              style={{
                borderColor: filter === f ? 'transparent' : 'rgba(255,255,255,0.25)',
                background: filter === f ? 'var(--c-accent)' : 'rgba(0,0,0,0.25)',
                color: filter === f ? '#1a120c' : 'rgba(255,255,255,0.8)',
                backdropFilter: 'blur(8px)',
              }}
            >
              {f}
            </button>
          ))}
        </div>

        {/* content-start + no bottom anchor: rows take their natural height
            (~180px tickets) instead of stretching to fill 58% of the screen */}
        <div className="absolute left-[10%] right-[5%] top-[43%] grid grid-cols-3 content-start gap-[calc(var(--u)*2)]">
          {visible.map((p, i) => (
            <TicketCard key={p.id} project={p} index={i} onOpen={() => setOpen(p)} />
          ))}
        </div>
      </div>

      {open && <ProjectModal project={open} onClose={() => setOpen(null)} />}
    </SceneShell>
  );
}

function TicketCard({
  project,
  index,
  onOpen,
}: {
  project: Project;
  index: number;
  onOpen: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      const rx = ((e.clientY - r.top) / r.height - 0.5) * -8;
      const ry = ((e.clientX - r.left) / r.width - 0.5) * 8;
      el.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    };
    const onLeave = () => {
      el.style.transform = 'perspective(800px) rotateX(0) rotateY(0)';
    };
    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <button
      ref={ref}
      data-ticket={index}
      onClick={onOpen}
      className="group relative h-auto w-full overflow-hidden rounded-xl text-left transition-transform duration-200 will-change-transform"
      style={{
        background: 'linear-gradient(160deg, #f2e4c4, #dcc79c)',
        color: '#3b2a2a',
        boxShadow: '0 14px 36px rgba(0,0,0,0.5)',
        padding: '18px 20px',
      }}
      aria-label={`Open journey log for ${project.title}`}
    >
      {/* notches */}
      <span
        className="absolute -left-2 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full"
        style={{ background: '#0a0806' }}
      />
      <span
        className="absolute -right-2 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full"
        style={{ background: '#0a0806' }}
      />
      <div className="flex items-baseline justify-between">
        <p className="font-mono text-[10px] uppercase tracking-[0.25em] opacity-60">
          Ticket Nº {String(index + 1).padStart(3, '0')}
        </p>
        <p className="font-mono text-[10px] uppercase tracking-widest opacity-60">
          {project.category}
        </p>
      </div>
      <h3 className="font-display text-3d mt-1 break-words text-xl">{project.title}</h3>
      <p className="mt-1 break-words text-sm leading-snug opacity-80">{project.summary}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {project.tech.slice(0, 3).map((t) => (
          <span
            key={t}
            className="rounded-full border border-[#3b2a2a33] px-2 py-0.5 font-mono text-[10px]"
          >
            {t}
          </span>
        ))}
      </div>
      <p className="mt-3 font-mono text-[10px] uppercase tracking-widest opacity-50 transition-opacity group-hover:opacity-90">
        Open journey log →
      </p>
    </button>
  );
}

function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  return (
    <Modal onClose={onClose} label={`Journey log: ${project.title}`}>
      <div className="max-h-[80vh] w-[min(640px,90vw)] overflow-y-auto rounded-2xl border p-8"
        style={{
          borderColor: 'rgba(255,255,255,0.16)',
          background: 'rgba(12,10,14,0.92)',
          backdropFilter: 'blur(20px)',
          color: '#fff',
        }}
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.3em]" style={{ color: 'var(--c-accent)' }}>
          Journey log · {project.category}
        </p>
        <h3 className="font-display text-3d mt-2 text-3xl">{project.title}</h3>
        <p className="mt-3 leading-relaxed opacity-85">{project.description}</p>
        <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest opacity-60">Role</p>
            <p className="mt-1">{project.role}</p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest opacity-60">Outcome</p>
            <p className="mt-1">{project.outcome}</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.tech.map((t) => (
            <span
              key={t}
              className="rounded-full border border-white/20 px-3 py-1 text-xs"
            >
              {t}
            </span>
          ))}
        </div>
        {project.links.length > 0 && (
          <div className="mt-6 flex gap-3">
            {project.links.map((l) => (
              <a
                key={l.label}
                href={l.url}
                target="_blank"
                rel="noreferrer"
                className="rounded-full px-5 py-2 text-sm font-medium"
                style={{ background: 'var(--c-accent)', color: '#1a120c' }}
              >
                {l.label}
              </a>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
