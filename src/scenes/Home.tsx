import { useSceneTimeline } from '@/hooks/useSceneTimeline';
import { SceneShell } from './SceneShell';
import { homeCopy } from '@/config/content';
import { BoardingPass } from '@/ui/BoardingPass';
import { Link } from 'react-router-dom';

const SCENE_INDEX = 0;

export function Home() {
  const innerRef = useSceneTimeline(SCENE_INDEX, (tl, root) => {
    const q = (s: string) => root.querySelector(s) as HTMLElement;
    // all content settles early in the timeline so it dwells through the
    // middle of the scene; the boarding pass keeps drifting as the tail
    tl.fromTo(
      q('[data-el="welcome"]'),
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.1, ease: 'power2.out' },
      0.04,
    )
      .fromTo(
        q('[data-el="name"]'),
        { opacity: 0, y: 50 },
        { opacity: 1, y: 0, duration: 0.16, ease: 'power3.out' },
        0.09,
      )
      .fromTo(
        q('[data-el="subtitle"]'),
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.1, ease: 'power2.out' },
        0.2,
      )
      .fromTo(
        q('[data-el="tagline"]'),
        { opacity: 0 },
        { opacity: 1, duration: 0.1 },
        0.3,
      )
      .fromTo(
        q('[data-el="story"]'),
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' },
        0.44,
      )
      .fromTo(
        q('[data-el="hint"]'),
        { opacity: 0 },
        { opacity: 1, duration: 0.08 },
        0.38,
      )
      .fromTo(
        q('[data-el="buttons"]'),
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.1, ease: 'power2.out' },
        0.4,
      )
      .fromTo(
        q('[data-el="pass"]'),
        { opacity: 0, y: 36, rotate: 7 },
        { opacity: 1, y: 0, rotate: -2, duration: 0.18, ease: 'power3.out' },
        0.3,
      )
      // long tail: the pass keeps swaying gently while the scene dwells
      .to(q('[data-el="pass"]'), { rotate: -0.6, duration: 0.4, ease: 'sine.inOut' }, 0.56);
  });

  const scrollALittle = () => {
    const lenis = window.__scrollEngine?.lenis;
    const target = (lenis?.scroll ?? window.scrollY) + window.innerHeight * 0.6;
    if (lenis) lenis.scrollTo(target, { duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 3) });
    else window.scrollTo({ top: target, behavior: 'smooth' });
  };

  return (
    <SceneShell index={SCENE_INDEX}>
      <div ref={innerRef} className="absolute inset-0">
        {/* left content block with scrim */}
        <div className="absolute left-[11%] top-1/2 w-[36%] -translate-y-1/2">
          <div
            className="rounded-3xl p-[calc(var(--u)*3)]"
            style={{
              background:
                'radial-gradient(120% 140% at 0% 0%, rgba(4,4,12,0.72) 0%, rgba(4,4,12,0.38) 45%, transparent 80%)',
              padding: 'calc(var(--u,1vw) * 3)',
            }}
          >
            <p
              data-el="welcome"
              className="fantasy-eyebrow"
              style={{ display: 'flex', alignItems: 'center', gap: '0.6em' }}
            >
              <span aria-hidden="true" className="sparkle-drift">✦</span>
              {homeCopy.welcome}
              <span aria-hidden="true" className="sparkle-drift" style={{ animationDelay: '1.2s' }}>✦</span>
            </p>
            <h1
              data-el="name"
              className="font-display text-fantasy mt-[calc(var(--u)*1)] text-[clamp(3.5rem,9vw,8rem)] leading-[0.95]"
            >
              {homeCopy.name}
            </h1>
            <div className="fantasy-flourish" aria-hidden="true">
              <span />❦<span />
            </div>
            <p data-el="subtitle" className="mt-[calc(var(--u)*1.2)] text-lg opacity-90">
              {homeCopy.subtitle}
            </p>
            <p data-el="tagline" className="mt-[calc(var(--u)*0.8)] max-w-[60ch] font-hand text-xl opacity-85">
              {homeCopy.tagline}
            </p>
            <p
              data-el="story"
              className="mt-[calc(var(--u)*1)] max-w-[56ch] text-[15px] leading-[1.75] opacity-75"
            >
              {homeCopy.story}
            </p>
            <div data-el="buttons" className="mt-[calc(var(--u)*2.2)] flex gap-3">
              <button
                onClick={scrollALittle}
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
