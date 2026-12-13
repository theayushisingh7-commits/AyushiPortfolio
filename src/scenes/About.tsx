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
      // bio description AFTER heading + subheading (it previously had no
      // animation hook at all, so it was visible from the first frame —
      // before the heading/subtitle had even animated in)
      .fromTo(
        q('[data-el="bio"]'),
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' },
        0.28,
      )
      .fromTo(
        q('[data-el="postcard"]'),
        { opacity: 0, y: 50, rotate: -5 },
        { opacity: 1, y: 0, rotate: -2, duration: 0.2, ease: 'power3.out' },
        0.36,
      )
      // ALL badges together. Bug was: querySelector(...) only ever selected
      // the FIRST badge, so badges 2–3 were visible from progress 0 while
      // badge 1 faded in at 0.38 — hence "appears much later". Target all.
      .fromTo(
        root.querySelectorAll<HTMLElement>('[data-el="badges"] > *'),
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' },
        0.5,
      );
  });

  return (
    <SceneShell index={SCENE_INDEX}>
      <div ref={innerRef} className="absolute inset-0">
        {/* Left column vertically centred as ONE group: heading +
            subheading + bio flow together and the whole block's centre
            sits on the screen's vertical midline. (SceneHeading's absolute
            top-anchoring couldn't do that, hence the in-flow replica of
            its structure — same data-el hooks the timeline animates.) */}
        <div className="absolute left-[10%] top-1/2 w-[36%] -translate-y-1/2">
          <div>
            <p className="fantasy-eyebrow whitespace-normal">
              <span aria-hidden="true">✦</span> Station 02 — Alpine Vista{' '}
              <span aria-hidden="true">✦</span>
            </p>
            <h2
              data-el="heading"
              className="font-display text-fantasy mt-3 break-words pb-2 text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.12]"
            >
              {aboutCopy.heading}
            </h2>
            <div data-el="sub">
              <p className="mt-3 max-w-[52ch] text-lg leading-relaxed opacity-85">
                {aboutCopy.subtitle}
              </p>
              <p
                className="font-hand mt-2 text-2xl leading-snug"
                style={{ color: 'var(--c-accent)' }}
              >
                still unpacking, still curious
              </p>
              <div className="fantasy-flourish" aria-hidden="true">
                <span />❦<span />
              </div>
            </div>
          </div>
          <div data-el="bio" className="relative mt-9">
            <p className="max-w-[52ch] text-base leading-relaxed opacity-90">{profile.bio}</p>
          </div>
        </div>

        {/* postcard — centre-right (was bottom-right, crowding the badges).
            Top-positioned by half its height because GSAP animates transform. */}
        <div data-el="postcard" className="absolute right-[6%] top-[calc(50%-169px)]">
          <Postcard />
        </div>

        {/* frosted fact badges — one aligned row, same baseline */}
        <div
          data-el="badges"
          className="absolute bottom-[17%] left-[11%] flex flex-wrap items-center gap-3"
        >
          <Badge label={`${profile.statesVisited} states visited`} />
          <Badge label="Fresher" />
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
