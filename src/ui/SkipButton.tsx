import { Link } from 'react-router-dom';
import { useJourneyStore } from '@/state/useJourneyStore';

/** Persistent escape hatch to the fast portfolio page. */
export function SkipButton() {
  const booted = useJourneyStore((s) => s.booted);
  if (!booted) return null;
  return (
    <Link
      to="/quick"
      className="absolute bottom-[4%] right-[2.5%] z-[60] rounded-full border border-white/20 bg-black/30 px-4 py-2 text-xs backdrop-blur-md transition-colors hover:bg-white/10"
      style={{ color: 'rgba(255,255,255,0.75)' }}
    >
      Skip to quick view
    </Link>
  );
}
