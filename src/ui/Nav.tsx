import { SCENES, type SceneId } from '@/config/scenes.config';
import { useJourneyStore } from '@/state/useJourneyStore';
import { profile } from '@/config/content';
import { SoundToggle } from './SoundToggle';
import { audio } from '@/audio/AudioManager';

interface Props {
  onNavigate: (index: number) => void;
}

/** Slim frosted top bar: initials stamp, scene links, resume, sound toggle. */
export function Nav({ onNavigate }: Props) {
  const sceneIndex = useJourneyStore((s) => s.sceneIndex);
  const modal = useJourneyStore((s) => s.activeModal);
  const booted = useJourneyStore((s) => s.booted);

  if (!booted || modal) return null;

  return (
    <nav
      className="absolute left-1/2 top-[2.5%] z-[60] flex -translate-x-1/2 items-center gap-1 rounded-full border px-3 py-2 backdrop-blur-xl"
      style={{
        borderColor: 'rgba(255,255,255,0.14)',
        background: 'rgba(8,8,12,0.45)',
        maxWidth: '92vw',
      }}
      aria-label="Journey sections"
    >
      <a
        href="#home"
        onClick={(e) => {
          e.preventDefault();
          onNavigate(0);
        }}
        className="mr-2 flex h-8 w-8 items-center justify-center rounded-full border font-mono text-[11px] font-bold"
        style={{ borderColor: 'var(--c-accent, #E58F65)', color: 'var(--c-accent, #E58F65)' }}
        aria-label="Back to home"
      >
        {profile.initials}
      </a>
      {SCENES.map((s, i) => {
        const active = sceneIndex === i;
        return (
          <a
            key={s.id}
            href={`#${s.id}`}
            onClick={(e) => {
              e.preventDefault();
              audio.playFx('ui-tick');
              onNavigate(i);
            }}
            className="relative px-3 py-1.5 text-[13px] transition-colors"
            style={{
              color: active ? 'var(--c-text, #fff)' : 'rgba(255,255,255,0.6)',
              fontWeight: active ? 600 : 400,
            }}
            aria-current={active ? 'true' : undefined}
          >
            {s.navLabel}
            {active && (
              <span
                className="absolute inset-x-3 -bottom-0.5 h-[2px] rounded-full"
                style={{ background: 'var(--c-accent, #E58F65)' }}
              />
            )}
          </a>
        );
      })}
      <span className="mx-1 h-5 w-px bg-white/15" />
      <a
        href={profile.resumeUrl}
        download
        className="rounded-full border border-white/25 px-3.5 py-1.5 text-[13px] transition-colors hover:bg-white/10"
        style={{ color: 'rgba(255,255,255,0.85)' }}
      >
        Resume
      </a>
      <SoundToggle />
    </nav>
  );
}

export type { SceneId };
