import { useSceneTimeline } from '@/hooks/useSceneTimeline';
import { SceneShell } from './SceneShell';
import { SceneHeading } from './SceneHeading';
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
        <SceneHeading
          eyebrow="Station 02 — Alpine Vista"
          title={aboutCopy.heading}
          sub={aboutCopy.subtitle}
          accent="still unpacking, still curious"
          top="14%"
        />
        <div className="absolute left-[10%] top-[47%] w-[32%]">
          <div
            className="absolute"
            style={{
              inset: '-15% -25%',
              background:
                'radial-gradient(120% 130% at 0% 0%, rgba(6,6,14,0.7) 0%, rgba(6,6,14,0.35) 45%, transparent 80%)',
            }}
          />
          <div className="relative">
            <p className="max-w-[52ch] text-base leading-relaxed opacity-80">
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
          className="absolute bottom-[10%] left-[11%] flex gap-3"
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
