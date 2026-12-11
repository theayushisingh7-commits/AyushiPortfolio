import { TrainInterior3D } from './TrainInterior3D';

/**
 * L4 carriage interior frame — real 3D scene (react-three-fiber).
 * The window is a genuine opening so the scene video shows through.
 * Parallax offset is applied by the parent rig.
 */
export function CarriageFrame() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <TrainInterior3D />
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
