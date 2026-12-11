import { useState } from 'react';
import { aboutCopy, profile } from '@/config/content';

/** Flip-card postcard: front = message + stamp + postmark, back = facts. */
export function Postcard() {
  const [flipped, setFlipped] = useState(false);

  return (
    <button
      onClick={() => setFlipped((f) => !f)}
      aria-label={flipped ? 'Postcard back: based in, loves, currently' : 'Postcard front: click to flip'}
      className="relative block h-[340px] w-[440px] cursor-pointer text-left"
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
            background: 'linear-gradient(150deg, #f6ecd4, #e9d8b4)',
            color: '#3b2a2a',
            boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
          }}
        >
          <p className="font-hand text-2xl leading-snug">
            Wish you were here — {profile.city}. The mountains are doing their best impression of a
            film set and I am very small inside it.
          </p>
          <div className="absolute right-5 top-5 flex h-16 w-14 items-center justify-center rounded-sm border-2 border-dashed border-[#3b2a2a66] bg-[#d9c9a0] text-[9px] uppercase tracking-widest">
            stamp
          </div>
          <div className="absolute bottom-4 left-6 rotate-[-8deg] rounded-full border-2 border-[#3b2a2a55] px-3 py-1 font-mono text-[10px] uppercase tracking-widest opacity-70">
            {profile.city} to everywhere
          </div>
        </div>
        {/* back */}
        <div
          className="absolute inset-0 overflow-hidden rounded-md p-6"
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            background: 'linear-gradient(150deg, #efe3cc, #dcc9a4)',
            color: '#3b2a2a',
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
          </div>
          <p className="absolute bottom-4 right-5 font-hand text-xl opacity-70">— A.</p>
        </div>
      </div>
    </button>
  );
}
