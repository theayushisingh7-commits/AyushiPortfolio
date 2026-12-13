import { useState } from 'react';
import { aboutCopy, profile } from '@/config/content';

/** Flip-card postcard: front = message + stamp + postmark, back = facts. */
export function Postcard() {
  const [flipped, setFlipped] = useState(false);

  return (
    <button
      onClick={() => setFlipped((f) => !f)}
      aria-label={flipped ? 'Postcard back: based in, loves, currently' : 'Postcard front: click to flip'}
      className="relative block h-[338px] w-[430px] cursor-pointer text-left"
      style={{ perspective: '1200px' }}
    >
      <div
        className="relative h-full w-full transition-transform duration-700"
        style={{
          transformStyle: 'preserve-3d',
          transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
      >
        {/* front */}
        <div
          className="absolute inset-0 overflow-hidden rounded-md p-6"
          style={{
            backfaceVisibility: 'hidden',
            // alpine steel-blue paper — matches the About scene palette
            // (mid #3C516B / light #A9BCD3) instead of warm cream
            background: 'linear-gradient(150deg, #d7e4f0, #a9bfd8)',
            color: '#1c2f47',
            boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
          }}
        >
          {/* Letter layout: message column + stamp column side-by-side in
              normal flow, so the stamp can never sit on top of the words.
              The postmark lives in its own row at the bottom, constrained
              to the card width so it can't overflow the edges. */}
          <div className="flex h-full flex-col">
            <div className="flex items-start gap-4">
              <p className="font-hand min-w-0 flex-1 text-[22px] leading-snug">
                Wish you were here — {profile.city}. The mountains are doing their best impression
                of a film set and I am very small inside it. The train is slow, the chai is hot,
                and every stop so far has a story worth keeping.
              </p>
              {/* vintage Indian postage stamp — Taj Mahal at sunrise */}
              <div
                className="h-20 w-16 shrink-0 rotate-2 overflow-hidden rounded-[3px] border border-[#26364a33] bg-[#d7e3ef] p-[3px] shadow-[0_2px_6px_rgba(22,40,61,0.35)]"
                role="img"
                aria-label="Vintage Indian postage stamp showing the Taj Mahal"
              >
                <svg viewBox="0 0 120 150" className="block h-full w-full" aria-hidden="true">
                  <defs>
                    <linearGradient id="stamp-sky" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#dcebf7" />
                      <stop offset="55%" stopColor="#eef4fa" />
                      <stop offset="100%" stopColor="#c3d4e8" />
                    </linearGradient>
                  </defs>
                  <rect width="120" height="150" fill="#d7e3ef" />
                  <rect x="4" y="4" width="112" height="142" fill="url(#stamp-sky)" />
                  {/* tricolour bands */}
                  <rect x="4" y="4" width="112" height="7" fill="#e87f35" />
                  <rect x="4" y="11" width="112" height="7" fill="#fdfaf0" />
                  <rect x="4" y="18" width="112" height="7" fill="#2e8b57" />
                  <rect x="4" y="4" width="112" height="142" fill="none" stroke="#4a6a8c" strokeWidth="2" />
                  {/* denomination */}
                  <text x="108" y="40" textAnchor="end" fontFamily="Georgia, serif" fontSize="11" fontWeight="bold" fill="#33506e">25p</text>
                  <text x="12" y="40" fontFamily="Georgia, serif" fontSize="8" letterSpacing="1" fill="#4a6a8c">INDIA POST</text>
                  {/* sunrise — in the scene's amber accent */}
                  <circle cx="60" cy="58" r="15" fill="#e8a24a" opacity="0.9" />
                  {/* Taj Mahal silhouette (slate engraving ink) */}
                  <g fill="#33506e">
                    <rect x="23" y="62" width="5" height="38" />
                    <rect x="92" y="62" width="5" height="38" />
                    <circle cx="25.5" cy="60" r="4" />
                    <circle cx="94.5" cy="60" r="4" />
                    <rect x="21" y="100" width="9" height="3" />
                    <rect x="90" y="100" width="9" height="3" />
                    <path d="M60 40 C49 53 45 61 45 73 L75 73 C75 61 71 53 60 40 Z" />
                    <rect x="59" y="31" width="2" height="10" />
                    <circle cx="60" cy="29" r="2.5" />
                    <rect x="38" y="73" width="44" height="23" />
                    <rect x="30" y="96" width="60" height="5" />
                  </g>
                  <path d="M55 96 L65 96 L63 82 L57 82 Z" fill="#e8f1f9" />
                  {/* reflecting pool */}
                  <g stroke="#4a6a8c" strokeWidth="1.6" strokeLinecap="round" opacity="0.8">
                    <line x1="34" y1="108" x2="86" y2="108" />
                    <line x1="42" y1="114" x2="78" y2="114" strokeDasharray="5 4" />
                    <line x1="50" y1="120" x2="70" y2="120" strokeDasharray="4 4" />
                  </g>
                  <text x="60" y="140" textAnchor="middle" fontFamily="Georgia, serif" fontSize="15" fontWeight="bold" letterSpacing="4" fill="#33506e">INDIA</text>
                </svg>
              </div>
            </div>
            <div className="mt-auto flex justify-center pb-1 pt-6">
              <div className="max-w-full rotate-[-4deg] overflow-hidden text-ellipsis whitespace-nowrap rounded-full border-2 border-[#26364a66] px-4 py-1 text-center font-mono text-[10px] uppercase tracking-widest opacity-70">
                {profile.city} to everywhere
              </div>
            </div>
          </div>
        </div>
        {/* back */}
        <div
          className="absolute inset-0 overflow-hidden rounded-md p-6"
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            background: 'linear-gradient(150deg, #cbdcee, #9db4cf)',
            color: '#1c2f47',
            boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
          }}
        >
          <div className="space-y-4 font-mono text-sm">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] opacity-60">{aboutCopy.basedIn}</p>
              <p className="font-bold">{profile.city}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] opacity-60">{aboutCopy.loves}</p>
              <p>{aboutCopy.lovesValue}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] opacity-60">
                {aboutCopy.currently}
              </p>
              <p>{aboutCopy.currentlyValue}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] opacity-60">Next stop</p>
              <p>Everywhere — still unfolding, one platform at a time</p>
            </div>
          </div>
          <p className="absolute bottom-4 right-5 font-hand text-xl opacity-70">— A.</p>
        </div>
      </div>
    </button>
  );
}
