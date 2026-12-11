import { useSceneTimeline } from '@/hooks/useSceneTimeline';
import { SceneShell } from './SceneShell';
import { aboutCopy, profile } from '@/config/content';
import { Postcard } from '@/ui/Postcard';

const SCENE_INDEX = 1;

export function About() {
  const innerRef = useSceneTimeline(SCENE_INDEX, (tl, root) => {
    const q = (s: string) => root.querySelector(s) as HTMLElement;
    tl.fromTo(
      q('[data-el="heading"]'),
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 0.16, ease: 'power3.out' },
      0.05,
    )
      .fromTo(
        q('[data-el="sub"]'),
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' },
        0.14,
      )
      .fromTo(
        q('[data-el="postcard"]'),
        { opacity: 0, y: 50, rotate: -5 },
        { opacity: 1, y: 0, rotate: -2, duration: 0.2, ease: 'power3.out' },
        0.2,
      )
      .fromTo(
        q('[data-el="badges"] > *'),
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.1, stagger: 0.06, ease: 'power2.out' },
        0.4,
      );
  });

  return (
    <SceneShell index={SCENE_INDEX}>
      <div ref={innerRef} className="absolute inset-0">
        <div className="absolute left-[6%] top-[16%] w-[30%]">
          <div
            className="rounded-3xl p-[calc(var(--u)*3)]"
            style={{
              background: 'linear-gradient(90deg, rgba(0,0,0,0.5), rgba(0,0,0,0.2) 70%, transparent)',
            }}
          >
            <h2
              data-el="heading"
              className="font-display text-3d-light text-[clamp(2.5rem,6vw,5rem)] leading-none"
              style={{ letterSpacing: '-0.01em' }}
            >
              {aboutCopy.heading}
            </h2>
            <p data-el="sub" className="mt-[calc(var(--u)*1)] text-lg opacity-85">
              {aboutCopy.subtitle}
            </p>
            <p className="mt-[calc(var(--u)*2)] max-w-[55ch] text-base leading-relaxed opacity-80">
              {profile.bio}
            </p>
          </div>
        </div>

        {/* postcards on the "table" right side */}
        <div data-el="postcard" className="absolute bottom-[12%] right-[8%]">
          <Postcard />
        </div>

        {/* frosted fact badges */}
        <div
          data-el="badges"
          className="absolute bottom-[10%] left-[6%] flex gap-3"
        >
          <Badge label={`${profile.countriesVisited} countries visited`} />
          <Badge label={`${profile.yearsExperience} years of experience`} />
          <Badge label="Coffee and cocoa powered" />
        </div>
      </div>
    </SceneShell>
  );
}

function Badge({ label }: { label: string }) {
  return (
    <span
      className="rounded-full border px-4 py-1.5 text-xs backdrop-blur-md"
      style={{
        borderColor: 'rgba(255,255,255,0.18)',
        background: 'rgba(255,255,255,0.08)',
        backdropFilter: 'blur(14px)',
        letterSpacing: '0.08em',
      }}
    >
      {label}
    </span>
  );
}
