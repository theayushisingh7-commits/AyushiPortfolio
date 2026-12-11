import { Quick } from './Quick';

/**
 * Mobile gate: the journey is desktop-only. On small/touch devices we render
 * the Quick page with a dismissible banner. Decision made once on load.
 */
export function MobileGate() {
  const isDesktop =
    typeof window !== 'undefined' &&
    window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches;

  if (isDesktop) return null;

  return (
    <>
      <div className="border-b border-amber-200/30 bg-amber-100/10 px-4 py-2 text-center text-sm text-amber-100">
        The full train journey is made for desktop. This is the quick version.{' '}
        <a href="/" className="underline underline-offset-2">
          Try anyway
        </a>
      </div>
      <Quick />
    </>
  );
}
