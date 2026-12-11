import { useEffect, useRef, useState } from 'react';
import { profile } from '@/config/content';
import { preloadBootAssets, preloadRemainingPosters, isSlowConnection, preloadProgress, preloadIdle } from '@/engine/preload';
import { audio } from '@/audio/AudioManager';

/**
 * Boarding-pass loader. Shows real progress for boot assets; two buttons:
 * Board the Train (unlocks audio) and Skip the journey (/quick).
 */
export function Loader({ onBoard }: { onBoard: () => void }) {
  const [progress, setProgress] = useState(0);
  const [slow, setSlow] = useState(false);
  const doneRef = useRef(false);

  useEffect(() => {
    setSlow(isSlowConnection());
    preloadBootAssets();
    preloadRemainingPosters();

    // Loader progress = real fraction of warmed boot assets. The bar only
    // completes once the queue is genuinely idle (plus a short min duration
    // so it doesn't flash on cached reloads).
    const start = performance.now();
    const minDur = 1200;
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const elapsed = performance.now() - start;
      const real = preloadProgress();
      // tiny floor (max 15%) so the bar shows "starting" while the first
      // fetches land; after that it tracks the real fraction exactly
      const floor = Math.min(0.15, elapsed / 8000);
      setProgress((p) => Math.max(p, Math.min(0.98, Math.max(real, floor))));
      if (elapsed > minDur && (preloadIdle() || elapsed > 12000)) {
        doneRef.current = true;
        setProgress(1);
        cancelAnimationFrame(raf);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const board = () => {
    audio.unlock();
    audio.playFx('whistle');
    onBoard();
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center"
      style={{ background: '#0a0c12' }}
      role="dialog"
      aria-label="Boarding"
    >
      <div className="w-[min(520px,92vw)]">
        {/* boarding pass card */}
        <div
          className="rounded-xl p-8 font-mono"
          style={{
            background: 'linear-gradient(160deg, #f4ead2, #e8d9b8)',
            color: '#3b2a2a',
            transform: 'rotate(-1.5deg)',
            boxShadow: '0 30px 80px rgba(0,0,0,0.6)',
          }}
        >
          <div className="flex items-start justify-between border-b border-dashed border-[#3b2a2a55] pb-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">
                Now boarding · Platform 1
              </p>
              <p className="mt-2 text-2xl font-bold tracking-widest">{profile.initials}</p>
              <p className="text-xs opacity-70">{profile.name}</p>
            </div>
            <div className="text-right text-[10px] uppercase tracking-widest opacity-70">
              <p>Car</p>
              <p className="text-lg font-bold">7</p>
              <p>Seat 01A</p>
            </div>
          </div>

          {/* ticket-stub progress bar */}
          <div className="mt-6">
            <div className="flex justify-between text-[10px] uppercase tracking-widest opacity-70">
              <span>Departure</span>
              <span>{Math.round(progress * 100)}%</span>
            </div>
            <div className="mt-2 flex h-4 overflow-hidden rounded-full border border-[#3b2a2a33]">
              <div
                className="h-full transition-[width] duration-200"
                style={{
                  width: `${progress * 100}%`,
                  background:
                    'repeating-linear-gradient(90deg,#3b2a2a 0 6px,transparent 6px 10px)',
                }}
              />
            </div>
            {/* perforation */}
            <div className="mt-3 flex items-center gap-2">
              <span className="h-px flex-1 border-t border-dashed border-[#3b2a2a55]" />
              <span className="text-[10px] uppercase tracking-widest opacity-60">
                {progress >= 1 ? 'All aboard' : 'Fueling the engine'}
              </span>
              <span className="h-px flex-1 border-t border-dashed border-[#3b2a2a55]" />
            </div>
          </div>
        </div>

        {slow && (
          <div className="mt-6 rounded-xl border border-amber-200/30 bg-amber-100/10 p-4 text-center text-sm text-amber-100">
            Slow connection detected.{' '}
            <a href="/quick" className="underline underline-offset-2">
              Switch to quick view?
            </a>
          </div>
        )}

        <div className="mt-8 flex justify-center gap-4">
          <button
            onClick={board}
            disabled={progress < 0.5}
            className="rounded-full px-8 py-3 text-sm font-semibold transition-all hover:scale-[1.03] disabled:opacity-40"
            style={{ background: '#E58F65', color: '#1a120c' }}
          >
            Board the Train
          </button>
          <a
            href="/quick"
            className="rounded-full border border-white/30 px-8 py-3 text-sm transition-colors hover:bg-white/10"
            style={{ color: '#fff' }}
          >
            Skip the journey
          </a>
        </div>
      </div>
    </div>
  );
}
