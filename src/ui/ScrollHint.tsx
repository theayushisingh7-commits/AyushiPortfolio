import { useEffect, useState } from 'react';
import { useJourneyStore } from '@/state/useJourneyStore';

/**
 * "Scroll to explore" onboarding hint, shown right after "Board the Train".
 * Non-blocking (pointer-events-none): it teaches the gesture, then gets out
 * of the way the moment the user scrolls / touches / presses a nav key,
 * or after a few seconds. Only ever shows on the opening scene.
 */
export function ScrollHint() {
  const booted = useJourneyStore((s) => s.booted);
  const sceneIndex = useJourneyStore((s) => s.sceneIndex);
  const [dismissed, setDismissed] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!booted) return;
    const dismiss = () => {
      setLeaving(true);
      window.setTimeout(() => setDismissed(true), 450);
    };
    const onGesture = () => dismiss();
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) dismiss();
    };
    // programmatic scroll (e.g. "Begin the journey") fires no wheel event —
    // poll the real scroll position too
    const poll = window.setInterval(() => {
      if (window.scrollY > 60) dismiss();
    }, 250);

    window.addEventListener('wheel', onGesture, { passive: true });
    window.addEventListener('touchstart', onGesture, { passive: true });
    window.addEventListener('keydown', onKey);
    const auto = window.setTimeout(dismiss, 9000);
    return () => {
      window.clearInterval(poll);
      window.clearTimeout(auto);
      window.removeEventListener('wheel', onGesture);
      window.removeEventListener('touchstart', onGesture);
      window.removeEventListener('keydown', onKey);
    };
  }, [booted]);

  if (!booted || dismissed || sceneIndex !== 0) return null;

  return (
    // dead-centre of the screen (flexbox on a full-screen wrapper), large
    <div
      className="pointer-events-none absolute inset-0 z-[70] flex items-center justify-center"
      role="status"
      aria-label="Scroll to explore"
    >
      <div
        className="scroll-hint-in flex flex-col items-center gap-6 rounded-[2.5rem] border border-white/25 px-16 py-12 backdrop-blur-xl transition-opacity duration-500"
        style={{
          opacity: leaving ? 0 : 1,
          background: 'rgba(8,10,18,0.66)',
          boxShadow: '0 30px 90px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.12)',
        }}
      >
        {/* mouse outline with travelling wheel-dot */}
        <span
          aria-hidden="true"
          className="relative flex h-24 w-[52px] shrink-0 justify-center rounded-full border-[3px] border-white/75 pt-3"
        >
          <span className="scroll-hint-dot block h-4 w-2 rounded-full bg-[#E58F65]" />
        </span>
        <span className="whitespace-nowrap font-mono text-2xl font-bold uppercase tracking-[0.34em] text-[#F3ECDD] md:text-3xl">
          Scroll to explore
        </span>
        {/* double chevron, bouncing downward */}
        <span className="flex flex-col items-center" aria-hidden="true">
          <svg
            className="scroll-hint-chevron shrink-0"
            width="34"
            height="34"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#E58F65"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
          <svg
            className="scroll-hint-chevron -mt-4 shrink-0"
            style={{ animationDelay: '0.3s' }}
            width="34"
            height="34"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#E58F65"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      </div>
    </div>
  );
}
