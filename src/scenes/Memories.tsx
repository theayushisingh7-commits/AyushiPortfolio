import { useEffect, useRef, useState } from 'react';
import { useSceneTimeline } from '@/hooks/useSceneTimeline';
import { SceneShell } from './SceneShell';
import { memories } from '@/config/content';
import { Modal } from '@/ui/Modal';
import { useJourneyStore } from '@/state/useJourneyStore';

const SCENE_INDEX = 5;

// scatter polaroids across the lower window frame
const POSITIONS = [
  { left: '6%', top: '52%', rotate: -6 },
  { left: '20%', top: '60%', rotate: 4 },
  { left: '34%', top: '50%', rotate: -3 },
  { left: '48%', top: '62%', rotate: 5 },
  { left: '62%', top: '54%', rotate: -5 },
  { left: '76%', top: '60%', rotate: 3 },
  { left: '12%', top: '72%', rotate: 2 },
  { left: '40%', top: '74%', rotate: -4 },
  { left: '66%', top: '72%', rotate: 6 },
  { left: '84%', top: '48%', rotate: -2 },
];

export function Memories() {
  const [openId, setOpenId] = useState<string | null>(null);
  const setModal = useJourneyStore((s) => s.setModal);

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
      0.12,
    );
    root.querySelectorAll<HTMLElement>('[data-polaroid]').forEach((el, i) => {
      tl.fromTo(
        el,
        { opacity: 0, y: 60, rotate: 8 },
        { opacity: 1, y: 0, rotate: 0, duration: 0.12, ease: 'power3.out' },
        0.2 + i * 0.06,
      );
    });
  });

  const openIndex = openId ? memories.findIndex((m) => m.id === openId) : -1;

  const navigate = (dir: 1 | -1) => {
    if (openIndex < 0) return;
    const next = (openIndex + dir + memories.length) % memories.length;
    setOpenId(memories[next].id);
  };

  return (
    <SceneShell index={SCENE_INDEX}>
      <div ref={innerRef} className="absolute inset-0">
        <div className="absolute left-[5%] top-[8%]">
          <h2
            data-el="heading"
            className="font-display text-3d-light text-[clamp(2.5rem,6vw,5rem)] leading-none"
            style={{ letterSpacing: '-0.01em', textShadow: '0 2px 24px rgba(0,0,0,0.7)' }}
          >
            Memories
          </h2>
          <p data-el="sub" className="mt-[calc(var(--u)*1)] text-lg opacity-85">
            Places that stayed with me
          </p>
        </div>

        {memories.map((m, i) => {
          const pos = POSITIONS[i % POSITIONS.length];
          return (
            <button
              key={m.id}
              data-polaroid={i}
              onClick={() => {
                setModal(`memory-${m.id}`);
                setOpenId(m.id);
              }}
              className="absolute w-[190px] rounded-sm bg-[#f6f1e4] p-2 pb-7 text-left shadow-[0_14px_36px_rgba(0,0,0,0.55)] transition-transform hover:z-40 hover:scale-105"
              style={{ left: pos.left, top: pos.top, transform: `rotate(${pos.rotate}deg)` }}
              aria-label={`Memory: ${m.place}`}
            >
              <img
                src={m.photo}
                alt={m.place}
                className="aspect-[3/2] w-full object-cover"
                loading="lazy"
              />
              <p className="mt-1.5 text-center font-hand text-lg leading-tight text-[#3b2a2a]">
                {m.place}
              </p>
              <p className="text-center font-mono text-[9px] uppercase tracking-widest text-[#3b2a2a88]">
                {m.date}
              </p>
            </button>
          );
        })}
      </div>

      {openId && (
        <MemoryLightbox
          memory={memories[openIndex]}
          index={openIndex}
          total={memories.length}
          onClose={() => setOpenId(null)}
          onNav={navigate}
        />
      )}
    </SceneShell>
  );
}

import type { Memory } from '@/config/content';

function MemoryLightbox({
  memory,
  index,
  total,
  onClose,
  onNav,
}: {
  memory: Memory;
  index: number;
  total: number;
  onClose: () => void;
  onNav: (dir: 1 | -1) => void;
}) {
  const navRef = useRef(onNav);
  navRef.current = onNav;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') navRef.current(-1);
      if (e.key === 'ArrowRight') navRef.current(1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <Modal onClose={onClose} label={`Memory: ${memory.place}. ${index + 1} of ${total}`}>
      <div
        className="w-[min(720px,92vw)] rounded-2xl border p-6"
        style={{
          borderColor: 'rgba(255,255,255,0.16)',
          background: 'rgba(8,10,18,0.94)',
          backdropFilter: 'blur(20px)',
          color: '#fff',
        }}
      >
        <div className="flex items-center justify-between">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] opacity-60">
            {index + 1} / {total}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => onNav(-1)}
              className="rounded-full border border-white/25 px-4 py-1.5 text-sm"
              aria-label="Previous memory"
            >
              ←
            </button>
            <button
              onClick={() => onNav(1)}
              className="rounded-full border border-white/25 px-4 py-1.5 text-sm"
              aria-label="Next memory"
            >
              →
            </button>
          </div>
        </div>
        <img
          src={memory.photo}
          alt={memory.place}
          className="mt-4 aspect-[3/2] w-full rounded-lg object-cover"
        />
        <h3 className="font-display text-3d mt-4 text-2xl">{memory.place}</h3>
        <p className="font-mono text-xs uppercase tracking-widest opacity-60">{memory.date}</p>
        <p className="mt-1 font-hand text-xl opacity-90">{memory.caption}</p>
        <p className="mt-3 leading-relaxed opacity-85">{memory.story}</p>
      </div>
    </Modal>
  );
}
