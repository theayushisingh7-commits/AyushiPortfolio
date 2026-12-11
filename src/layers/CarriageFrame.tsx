import { useEffect, useState } from 'react';

/**
 * L4 carriage interior frame. Uses /media/interior/frame.webp when present;
 * otherwise renders the CSS-drawn placeholder (dark wood border, aperture,
 * curtain edge, table hint). Parallax offset is applied by the parent rig.
 */
export function CarriageFrame() {
  const [hasFrame, setHasFrame] = useState<boolean | null>(null);

  useEffect(() => {
    const img = new Image();
    img.onload = () => setHasFrame(true);
    img.onerror = () => setHasFrame(false);
    img.src = '/media/interior/frame.webp';
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {hasFrame === true ? (
        <img
          src="/media/interior/frame.webp"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          draggable={false}
        />
      ) : (
        <CssFrame />
      )}
      {/* soft diagonal glass reflection above the glass layer */}
      <div
        className="absolute inset-0 mix-blend-screen"
        style={{
          backgroundImage: 'url(/media/interior/glass-reflection.webp)',
          backgroundSize: 'cover',
          opacity: 0.12,
        }}
      />
    </div>
  );
}

function CssFrame() {
  return (
    <div
      className="absolute inset-0"
      style={{
        boxShadow: 'inset 0 0 0 18px #1a120c, inset 0 0 0 22px #0d0906',
        borderRadius: '2vmin',
      }}
    >
      <div
        className="absolute"
        style={{
          left: '6%',
          right: '6%',
          top: '10%',
          bottom: '14%',
          borderRadius: '3vmin',
          boxShadow: 'inset 0 0 0 10px #241a12, inset 0 0 60px rgba(0,0,0,0.8)',
          background: 'rgba(10,8,6,0.55)',
        }}
      />
      <div
        className="absolute"
        style={{
          left: 0,
          top: '8%',
          bottom: '12%',
          width: '7%',
          background:
            'linear-gradient(90deg, rgba(30,18,12,0.9), rgba(30,18,12,0.4) 70%, transparent)',
          borderRadius: '0 4vmin 4vmin 0',
        }}
      />
      <div
        className="absolute"
        style={{
          right: '4%',
          bottom: '4%',
          width: '22%',
          height: '10%',
          background: 'linear-gradient(180deg, #2a1d12, #1a110a)',
          borderRadius: '1vmin 1vmin 0 0',
          boxShadow: '0 -6px 24px rgba(0,0,0,0.5)',
        }}
      />
    </div>
  );
}
