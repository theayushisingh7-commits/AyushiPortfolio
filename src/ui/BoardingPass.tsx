import { profile } from '@/config/content';

/** Cream paper boarding pass with barcode, slightly tilted. */
export function BoardingPass() {
  return (
    <div
      className="w-[300px] rounded-lg p-5 font-mono text-[13px]"
      style={{
        background: 'linear-gradient(160deg, #f4ead2, #e8d9b8)',
        color: '#3b2a2a',
        transform: 'rotate(-2deg)',
        boxShadow: '0 18px 40px rgba(0,0,0,0.45), 0 2px 6px rgba(0,0,0,0.3)',
      }}
    >
      <div className="flex items-start justify-between border-b border-dashed border-[#3b2a2a55] pb-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">Boarding pass</p>
          <p className="mt-1 text-lg font-bold tracking-widest">{profile.initials}</p>
        </div>
        <div className="text-right text-[10px] uppercase tracking-widest opacity-70">
          <p>Seat</p>
          <p className="text-base font-bold">01A</p>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-[11px] uppercase tracking-wider">
        <div>
          <p className="opacity-60">Passenger</p>
          <p className="font-bold">{profile.name}</p>
        </div>
        <div>
          <p className="opacity-60">From</p>
          <p className="font-bold">Home</p>
        </div>
        <div>
          <p className="opacity-60">To</p>
          <p className="font-bold">Everywhere</p>
        </div>
      </div>
      <div className="mt-4 flex h-8 items-end gap-[2px]">
        {Array.from({ length: 32 }).map((_, i) => (
          <span
            key={i}
            className="bg-[#3b2a2a]"
            style={{ width: i % 3 === 0 ? 3 : 1.5, height: `${40 + ((i * 7) % 60)}%` }}
          />
        ))}
      </div>
      <p className="mt-2 text-right text-[10px] uppercase tracking-widest opacity-60">
        Non-transferable · keep this stub
      </p>
    </div>
  );
}
