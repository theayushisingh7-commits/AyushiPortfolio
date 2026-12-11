import { SCENES } from '@/config/scenes.config';
import { useJourneyStore } from '@/state/useJourneyStore';
import { profile } from '@/config/content';
import { audio } from '@/audio/AudioManager';
import { SoundToggle } from './SoundToggle';
import {
  Sun,
  Snowflake,
  Palmtree,
  Leaf,
  Mountain,
  Umbrella,
  Lamp,
  Download,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const ICONS = [Sun, Snowflake, Palmtree, Leaf, Mountain, Umbrella, Lamp];

interface Props {
  onNavigate: (index: number) => void;
}

/**
 * Single fancy left navbar — merges the old top bar, bottom stamp tracker,
 * sound toggle, resume and quick-view links into one vertical rail.
 */
export function SideNav({ onNavigate }: Props) {
  const sceneIndex = useJourneyStore((s) => s.sceneIndex);
  const modal = useJourneyStore((s) => s.activeModal);
  const booted = useJourneyStore((s) => s.booted);

  if (!booted || modal) return null;

  return (
    <nav
      className="absolute left-[1.6%] top-1/2 z-[60] flex -translate-y-1/2 flex-col items-center gap-1 rounded-3xl border px-2 py-3 backdrop-blur-xl"
      style={{
        borderColor: 'rgba(255,255,255,0.14)',
        background:
          'linear-gradient(180deg, rgba(10,10,16,0.62), rgba(10,10,16,0.4))',
        boxShadow:
          '0 20px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)',
      }}
      aria-label="Journey navigation"
    >
      {/* initials stamp */}
      <a
        href="#home"
        onClick={(e) => {
          e.preventDefault();
          audio.playFx('ui-tick');
          onNavigate(0);
        }}
        className="mb-1 flex h-9 w-9 items-center justify-center rounded-full border font-mono text-[11px] font-bold"
        style={{
          borderColor: 'var(--c-accent, #E58F65)',
          color: 'var(--c-accent, #E58F65)',
          boxShadow: '0 0 14px rgba(229,143,101,0.35)',
        }}
        aria-label="Back to home"
      >
        {profile.initials}
      </a>

      <span className="my-1 h-px w-7 bg-gradient-to-r from-transparent via-white/25 to-transparent" />

      {/* scene stamps */}
      {SCENES.map((s, i) => {
        const Icon = ICONS[i % ICONS.length];
        const active = sceneIndex === i;
        const visited = i <= sceneIndex;
        return (
          <button
            key={s.id}
            onClick={() => {
              audio.playFx('ui-tick');
              onNavigate(i);
            }}
            aria-label={`Travel to ${s.navLabel}`}
            title={s.navLabel}
            className="group relative flex h-10 w-10 items-center justify-center rounded-2xl transition-all duration-300"
            style={{
              color: active
                ? '#1a120c'
                : visited
                  ? 'rgba(255,255,255,0.85)'
                  : 'rgba(255,255,255,0.35)',
              background: active
                ? 'linear-gradient(160deg, var(--c-accent, #E58F65), #d97b4a)'
                : 'transparent',
              boxShadow: active
                ? '0 6px 18px rgba(0,0,0,0.4), 0 0 16px rgba(229,143,101,0.35)'
                : 'none',
              transform: active ? 'scale(1.1)' : 'scale(1)',
            }}
          >
            <Icon size={17} strokeWidth={active ? 2.2 : 1.7} />
            {/* tooltip label */}
            <span
              className="pointer-events-none absolute left-[calc(100%+10px)] whitespace-nowrap rounded-lg border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
              style={{
                borderColor: 'rgba(255,255,255,0.16)',
                background: 'rgba(10,10,16,0.9)',
                color: 'rgba(255,255,255,0.85)',
                backdropFilter: 'blur(8px)',
              }}
            >
              {s.navLabel}
            </span>
            {/* active dot */}
            {active && (
              <span
                className="absolute -left-1.5 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full"
                style={{ background: 'var(--c-accent, #E58F65)' }}
              />
            )}
          </button>
        );
      })}

      <span className="my-1 h-px w-7 bg-gradient-to-r from-transparent via-white/25 to-transparent" />

      {/* resume */}
      <a
        href={profile.resumeUrl}
        download
        aria-label="Download resume"
        title="Resume"
        className="flex h-10 w-10 items-center justify-center rounded-2xl text-white/70 transition-colors hover:bg-white/10 hover:text-white"
      >
        <Download size={16} />
      </a>
      {/* quick view */}
      <Link
        to="/quick"
        aria-label="Skip to quick view"
        title="Quick view"
        className="flex h-10 w-10 items-center justify-center rounded-2xl text-white/70 transition-colors hover:bg-white/10 hover:text-white"
      >
        <ArrowRight size={16} />
      </Link>
      {/* sound */}
      <SoundToggle />
    </nav>
  );
}
