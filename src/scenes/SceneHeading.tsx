interface Props {
  /** small caps label above the title, e.g. "STATION 02 — ALPINE VISTA" */
  eyebrow: string;
  title: string;
  sub?: string;
  /** handwritten dream-line under the subtitle (Caveat) */
  accent?: string;
  /** vertical position, default 12% */
  top?: string;
  /** width of the heading block */
  width?: string;
  /** scrim behind text — 'light' for bright scenes like skills */
  scrim?: 'dark' | 'light';
  /** title gradient — 'dark' for bright scenes */
  tone?: 'light' | 'dark';
  /** horizontal alignment of the whole heading block */
  align?: 'left' | 'center';
  /** vertically centre the block on the viewport instead of using `top` */
  centerY?: boolean;
}

/**
 * Shared fantasy scene heading: glowing gradient display title, eyebrow
 * plate, subtitle, a handwritten dream-line and an ornamental flourish.
 * The frosted glass scrim keeps text legible over the footage.
 * Keeps the data-el hooks the scene timelines animate.
 */
export function SceneHeading({
  eyebrow,
  title,
  sub,
  accent,
  top = '12%',
  width = 'min(560px,40vw)',
  tone = 'light',
  align = 'left',
  centerY = false,
}: Props) {
  const centered = align === 'center';
  return (
    <div
      // NOTE: no Tailwind translate class here — in v4 that uses the CSS
      // `translate` property, which STACKS with the inline `transform`
      // below and double-shifted centred headings off the page centre.
      className={`absolute ${centered ? 'left-1/2 text-center' : 'left-[10%]'}`}
      style={{
        top: centerY ? '50%' : top,
        transform: centerY
          ? centered
            ? 'translate(-50%, -50%)'
            : 'translateY(-50%)'
          : centered
            ? 'translateX(-50%)'
            : undefined,
        width,
      }}
    >
      {/* No local scrim here anymore: SceneShell's single left→right wash
          covers every heading identically (the old per-heading radial blob
          stacked on top of it and read as a mismatched oval). The `scrim`
          prop is kept for API compatibility but no longer renders. */}
      <div className="relative">
        <p className="fantasy-eyebrow whitespace-normal">
          <span aria-hidden="true">✦</span> {eyebrow} <span aria-hidden="true">✦</span>
        </p>
        <h2
          data-el="heading"
          // leading 1.12 + bottom padding: Fraunces descenders (g, y) were
          // clipped by the tight 1.02 line-height
          className={`font-display mt-3 break-words pb-2 text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.12] ${tone === 'dark' ? 'text-fantasy-dark' : 'text-fantasy'}`}
        >
          {title}
        </h2>
        {/* sub + dream-line + flourish animate together, after the title */}
        <div data-el="sub">
          {sub && (
            <p className={`mt-3 max-w-[52ch] text-lg leading-relaxed opacity-85 ${centered ? 'mx-auto' : ''}`}>
              {sub}
            </p>
          )}
          {accent && (
            <p className="font-hand mt-2 text-2xl leading-snug" style={{ color: 'var(--c-accent)' }}>
              {accent}
            </p>
          )}
          <div className={`fantasy-flourish ${centered ? 'justify-center' : ''}`} aria-hidden="true">
            <span />❦<span />
          </div>
        </div>
      </div>
    </div>
  );
}
