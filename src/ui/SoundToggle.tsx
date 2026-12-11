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
      className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/15 text-white/75 transition-colors hover:bg-white/10 hover:text-white"
      style={{ opacity: booted ? 1 : 0.5 }}
    >
      {enabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
    </button>
  );
}
