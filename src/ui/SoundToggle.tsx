import { useJourneyStore } from '@/state/useJourneyStore';
import { Volume2, VolumeX } from 'lucide-react';
import { audio } from '@/audio/AudioManager';

export function SoundToggle() {
  const enabled = useJourneyStore((s) => s.audioEnabled);
  const booted = useJourneyStore((s) => s.booted);

  return (
    <button
      onClick={() => {
        const next = !enabled;
        useJourneyStore.getState().toggleAudio();
        audio.setEnabled(next);
        if (next) audio.playFx('ui-tick');
      }}
      aria-label={enabled ? 'Mute sound' : 'Unmute sound'}
      aria-pressed={enabled}
      className="ml-1 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/80 transition-colors hover:bg-white/10"
      style={{ opacity: booted ? 1 : 0.5 }}
    >
      {enabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
    </button>
  );
}
