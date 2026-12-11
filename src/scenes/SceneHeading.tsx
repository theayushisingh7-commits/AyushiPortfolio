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
  scrim = 'dark',
  tone = 'light',
}: Props) {
  return (
    <div className="absolute left-[10%]" style={{ top, width }}>
      {/* soft feathered glow scrim — extends past the text so the fade
          has room to dissolve; no hard box edges */}
      <div
        className="absolute"
        style={{
          inset: '-25% -40%',
          background:
            scrim === 'dark'
              ? 'radial-gradient(115% 125% at 0% 0%, rgba(6,6,14,0.62) 0%, rgba(6,6,14,0.28) 48%, transparent 85%)'
              : 'radial-gradient(115% 125% at 0% 0%, rgba(255,250,235,0.9) 0%, rgba(255,250,235,0.42) 50%, transparent 87%)',
        }}
      />
      <div className="relative">
        <p className="fantasy-eyebrow whitespace-normal">
          <span aria-hidden="true">✦</span> {eyebrow} <span aria-hidden="true">✦</span>
        </p>
        <h2
          data-el="heading"
          className={`font-display mt-3 break-words text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.02] ${tone === 'dark' ? 'text-fantasy-dark' : 'text-fantasy'}`}
        >
          {title}
        </h2>
        {/* sub + dream-line + flourish animate together, after the title */}
        <div data-el="sub">
          {sub && (
            <p className="mt-3 max-w-[52ch] text-lg leading-relaxed opacity-85">
              {sub}
            </p>
          )}
          {accent && (
            <p className="font-hand mt-2 text-2xl leading-snug" style={{ color: 'var(--c-accent)' }}>
              {accent}
            </p>
          )}
          <div className="fantasy-flourish" aria-hidden="true">
            <span />❦<span />
          </div>
        </div>
      </div>
    </div>
  );
}
