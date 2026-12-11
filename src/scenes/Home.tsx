import { useSceneTimeline } from '@/hooks/useSceneTimeline';
import { SceneShell } from './SceneShell';
import { homeCopy } from '@/config/content';
import { BoardingPass } from '@/ui/BoardingPass';
import { Link } from 'react-router-dom';

const SCENE_INDEX = 0;

export function Home() {
  const innerRef = useSceneTimeline(SCENE_INDEX, (tl, root) => {
    const q = (s: string) => root.querySelector(s) as HTMLElement;
    tl.fromTo(
      q('[data-el="welcome"]'),
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' },
      1.76,
    )
      .fromTo(
        q('[data-el="name"]'),
        { opacity: 0, y: 60 },
        { opacity: 1, y: 0, duration: 0.2, ease: 'power3.out' },
        1.80,
      )
      .fromTo(
        q('[data-el="subtitle"]'),
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.14, ease: 'power2.out' },
        1.88,
      )
      .fromTo(
        q('[data-el="tagline"]'),
        { opacity: 0 },
        { opacity: 1, duration: 0.12 },
        1.96,
      )
      .fromTo(
        q('[data-el="hint"]'),
        { opacity: 0 },
        { opacity: 1, duration: 0.1 },
        2.04,
      )
      .fromTo(
        q('[data-el="buttons"]'),
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' },
        2.08,
      )
      .fromTo(
        q('[data-el="pass"]'),
        { opacity: 0, y: 40, rotate: 6 },
        { opacity: 1, y: 0, rotate: -2, duration: 0.18, ease: 'power3.out' },
        1.99,
      );
  });

  return (
    <SceneShell index={SCENE_INDEX}>
      <div ref={innerRef} className="absolute inset-0">
        {/* left content block with scrim */}
        <div className="absolute left-[6%] top-1/2 w-[34%] -translate-y-1/2">
          <div
            className="rounded-3xl p-[calc(var(--u)*3)]"
            style={{
              background:
                'linear-gradient(90deg, rgba(0,0,0,0.55), rgba(0,0,0,0.25) 70%, transparent)',
              padding: 'calc(var(--u,1vw) * 3)',
            }}
          >
            <p
              data-el="welcome"
              className="font-mono text-[0.75rem] uppercase"
              style={{ letterSpacing: '0.28em', color: 'var(--c-accent)' }}
            >
              {homeCopy.welcome}
            </p>
            <h1
              data-el="name"
              className="font-display text-3d-light mt-[calc(var(--u)*1)] text-[clamp(3.5rem,9vw,8rem)] leading-[0.95]"
              style={{ letterSpacing: '-0.01em' }}
            >
              {homeCopy.name}
            </h1>
            <p data-el="subtitle" className="mt-[calc(var(--u)*1.5)] text-lg opacity-90">
              {homeCopy.subtitle}
            </p>
            <p data-el="tagline" className="mt-[calc(var(--u)*1)] max-w-[60ch] text-base opacity-80">
              {homeCopy.tagline}
            </p>
            <div data-el="buttons" className="mt-[calc(var(--u)*2.5)] flex gap-3">
              <button
                onClick={() => window.scrollBy({ top: window.innerHeight * 0.5, behavior: 'smooth' })}
                className="rounded-full px-6 py-2.5 text-sm font-medium transition-transform hover:scale-[1.03]"
                style={{ background: 'var(--c-accent)', color: '#1a120c' }}
              >
                {homeCopy.beginLabel}
              </button>
              <Link
                to="/quick"
                className="rounded-full border px-6 py-2.5 text-sm transition-colors hover:bg-white/10"
                style={{ borderColor: 'rgba(255,255,255,0.35)', color: 'var(--c-text)' }}
              >
                {homeCopy.quickLabel}
              </Link>
            </div>
          </div>
          <p
            data-el="hint"
            className="mt-[calc(var(--u)*2)] text-xs uppercase opacity-60"
            style={{ letterSpacing: '0.28em' }}
          >
            {homeCopy.scrollHint}
          </p>
        </div>

        {/* boarding pass bottom right */}
        <div data-el="pass" className="absolute bottom-[8%] right-[5%]">
          <BoardingPass />
        </div>
      </div>
    </SceneShell>
  );
}
