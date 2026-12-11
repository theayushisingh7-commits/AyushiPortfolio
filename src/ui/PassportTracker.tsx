import { useJourneyStore } from '@/state/useJourneyStore';
import { Sun, Snowflake, Palmtree, Leaf, Mountain, Umbrella, Lamp } from 'lucide-react';
import { SCENES } from '@/config/scenes.config';
import { audio } from '@/audio/AudioManager';

const ICONS = [Sun, Snowflake, Palmtree, Leaf, Mountain, Umbrella, Lamp];

interface Props {
  onNavigate: (index: number) => void;
}

/** Seven circular stamp outlines, bottom-left. Click = fast travel. */
export function PassportTracker({ onNavigate }: Props) {
  const sceneIndex = useJourneyStore((s) => s.sceneIndex);
  const booted = useJourneyStore((s) => s.booted);
  const modal = useJourneyStore((s) => s.activeModal);
  if (!booted || modal) return null;

  return (
    <div
      className="absolute bottom-[4%] left-[2.5%] z-[60] flex gap-2.5"
      role="navigation"
      aria-label="Scene stamps"
    >
      {SCENES.map((s, i) => {
        const Icon = ICONS[i % ICONS.length];
        const visited = i <= sceneIndex;
        const current = i === sceneIndex;
        return (
          <button
            key={s.id}
            onClick={() => {
              audio.playFx('ui-tick');
              onNavigate(i);
            }}
            aria-label={`Travel to ${s.navLabel}`}
            className="flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-300"
            style={{
              borderColor: current
                ? 'var(--c-accent, #E58F65)'
                : visited
                  ? 'rgba(255,255,255,0.55)'
                  : 'rgba(255,255,255,0.22)',
              color: visited ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.4)',
              background: current ? 'rgba(255,255,255,0.08)' : 'transparent',
              boxShadow: current ? '0 0 0 4px rgba(255,255,255,0.06)' : 'none',
              transform: current ? 'scale(1.12)' : 'scale(1)',
            }}
          >
            <Icon size={16} strokeWidth={current ? 2.2 : 1.6} />
          </button>
        );
      })}
    </div>
  );
}
