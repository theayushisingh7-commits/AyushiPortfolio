import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * L4 carriage interior rendered in real 3D (react-three-fiber).
 * The window is a genuine opening — no geometry covers it, so the scene
 * video shows through untouched. Replaces the keyed frame.png approach.
 */

// window aperture in world units (at z = 0) — generous opening so the
// scene video fills most of the viewport like a real carriage window
const WIN = { x0: -3.3, x1: 3.3, y0: -1.5, y1: 1.62 };
const WIN_CX = (WIN.x0 + WIN.x1) / 2;
const WIN_CY = (WIN.y0 + WIN.y1) / 2;
const WIN_W = WIN.x1 - WIN.x0;
const WIN_H = WIN.y1 - WIN.y0;

const wood = new THREE.MeshStandardMaterial({ color: '#4a3320', roughness: 0.8, metalness: 0.05 });
const woodDark = new THREE.MeshStandardMaterial({ color: '#33241a', roughness: 0.85, metalness: 0.03 });
const brass = new THREE.MeshStandardMaterial({ color: '#9a7440', roughness: 0.32, metalness: 0.85 });
const fabric = new THREE.MeshStandardMaterial({
  color: '#4a1f22',
  roughness: 0.95,
  metalness: 0,
  side: THREE.DoubleSide,
});
const paper = new THREE.MeshStandardMaterial({ color: '#d8c9a8', roughness: 0.9 });
const ceramic = new THREE.MeshStandardMaterial({ color: '#e8e2d4', roughness: 0.4 });
const journalMat = new THREE.MeshStandardMaterial({ color: '#5a1f1f', roughness: 0.7 });

/** Four wall planes around the window opening. */
function Walls() {
  const z = -1.4;
  const span = 14;
  const cy = WIN_CY;
  const ch = WIN_H;
  const cw = WIN_W;
  const xL = WIN.x0 - span / 2; // left wall center
  const xR = WIN.x1 + span / 2;
  const yT = WIN.y1 + (10 - ch) / 2;
  const yB = WIN.y0 - (10 - ch) / 2;
  return (
    <group>
      {/* left & right walls */}
      <mesh position={[xL, cy, z]} material={woodDark}>
        <planeGeometry args={[span, ch + 8]} />
      </mesh>
      <mesh position={[xR, cy, z]} material={woodDark}>
        <planeGeometry args={[span, ch + 8]} />
      </mesh>
      {/* top & bottom walls */}
      <mesh position={[WIN_CX, yT, z]} material={woodDark}>
        <planeGeometry args={[cw + span * 2, 10 - ch]} />
      </mesh>
      <mesh position={[WIN_CX, yB, z]} material={woodDark}>
        <planeGeometry args={[cw + span * 2, 10 - ch]} />
      </mesh>
    </group>
  );
}

/** Window molding: outer + inner trim boxes around the aperture. */
function WindowFrame() {
  const t = 0.16; // molding thickness
  const d = 0.5; // depth
  const z = -0.55;
  const bars = [
    // top, bottom, left, right — outer frame
    { p: [WIN_CX, WIN.y1 + t / 2, z], s: [WIN_W + t * 2, t, d] },
    { p: [WIN_CX, WIN.y0 - t / 2, z], s: [WIN_W + t * 2, t, d] },
    { p: [WIN.x0 - t / 2, WIN_CY, z], s: [t, WIN_H + t * 2, d] },
    { p: [WIN.x1 + t / 2, WIN_CY, z], s: [t, WIN_H + t * 2, d] },
    // inner bevel
    { p: [WIN_CX, WIN.y1 - t / 4, z + d / 2 + 0.02], s: [WIN_W, t / 2, d * 0.5] },
    { p: [WIN_CX, WIN.y0 + t / 4, z + d / 2 + 0.02], s: [WIN_W, t / 2, d * 0.5] },
    { p: [WIN.x0 + t / 4, WIN_CY, z + d / 2 + 0.02], s: [t / 2, WIN_H, d * 0.5] },
    { p: [WIN.x1 - t / 4, WIN_CY, z + d / 2 + 0.02], s: [t / 2, WIN_H, d * 0.5] },
    // center mullion bars (classic carriage window)
    { p: [WIN_CX, WIN_CY, z + d / 2 + 0.03], s: [0.07, WIN_H, 0.06] },
    { p: [WIN_CX, WIN_CY, z + d / 2 + 0.03], s: [WIN_W, 0.07, 0.06] },
  ];
  return (
    <group>
      {bars.map((b, i) => (
        <mesh key={i} position={b.p as [number, number, number]} material={i % 4 === 3 ? brass : wood}>
          <boxGeometry args={b.s as [number, number, number]} />
        </mesh>
      ))}
      {/* brass sill */}
      <mesh position={[WIN_CX, WIN.y0 - t - 0.05, z + 0.1]} material={brass}>
        <boxGeometry args={[WIN_W + 0.5, 0.09, 0.34]} />
      </mesh>
    </group>
  );
}

/** Heavy curtain on the left side, slightly parted. */
function Curtain() {
  return (
    <group position={[-4.7, 0.2, -0.9]} rotation={[0, 0.18, 0]}>
      <mesh material={fabric}>
        <boxGeometry args={[1.5, 4.6, 0.06]} />
      </mesh>
      {/* fold ridges */}
      {[-0.45, -0.15, 0.15, 0.45].map((x) => (
        <mesh key={x} position={[x, 0, 0.045]} material={fabric}>
          <boxGeometry args={[0.09, 4.6, 0.05]} />
        </mesh>
      ))}
      {/* brass curtain rod */}
      <mesh position={[0, 2.45, 0.1]} rotation={[0, 0, Math.PI / 2]} material={brass}>
        <cylinderGeometry args={[0.045, 0.045, 2.6, 12]} />
      </mesh>
      {[-1.15, 1.15].map((x) => (
        <mesh key={x} position={[x, 2.45, 0.1]} material={brass}>
          <sphereGeometry args={[0.09, 12, 12]} />
        </mesh>
      ))}
    </group>
  );
}

/** Foreground table: journal, teacup, brass lamp with warm light. */
function TableSet() {
  const lampRef = useRef<THREE.PointLight>(null);
  useFrame(({ clock }) => {
    if (lampRef.current) {
      const t = clock.elapsedTime;
      lampRef.current.intensity = 2.2 + Math.sin(t * 7.3) * 0.12 + Math.sin(t * 17.7) * 0.06;
    }
  });
  return (
    <group position={[2.1, -2.3, 1.7]} rotation={[-0.06, -0.15, 0]}>
      {/* table top */}
      <mesh position={[0, 0.42, 0]} material={wood}>
        <boxGeometry args={[2.4, 0.09, 1.0]} />
      </mesh>
      {/* legs */}
      {[[-1.05, -0.4], [1.05, -0.4], [-1.05, 0.4], [1.05, 0.4]].map(([x, z], i) => (
        <mesh key={i} position={[x, -0.35, z]} material={woodDark}>
          <cylinderGeometry args={[0.045, 0.055, 0.85, 8]} />
        </mesh>
      ))}
      {/* journal */}
      <mesh position={[-0.55, 0.5, 0.05]} rotation={[0, 0.25, 0]} material={journalMat}>
        <boxGeometry args={[0.62, 0.07, 0.45]} />
      </mesh>
      <mesh position={[-0.55, 0.545, 0.05]} rotation={[0, 0.25, 0]} material={paper}>
        <boxGeometry args={[0.56, 0.02, 0.4]} />
      </mesh>
      {/* teacup + saucer */}
      <group position={[0.35, 0.465, -0.1]}>
        <mesh material={ceramic}>
          <cylinderGeometry args={[0.11, 0.085, 0.1, 16]} />
        </mesh>
        <mesh position={[0, -0.055, 0]} material={ceramic}>
          <cylinderGeometry args={[0.16, 0.16, 0.02, 16]} />
        </mesh>
        <mesh position={[0.13, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={ceramic}>
          <torusGeometry args={[0.055, 0.014, 8, 16]} />
        </mesh>
      </group>
      {/* brass lamp */}
      <group position={[0.85, 0.47, 0.25]}>
        <mesh material={brass}>
          <cylinderGeometry args={[0.11, 0.14, 0.05, 16]} />
        </mesh>
        <mesh position={[0, 0.32, 0]} material={brass}>
          <cylinderGeometry args={[0.02, 0.02, 0.6, 8]} />
        </mesh>
        <mesh position={[0, 0.66, 0]} material={brass}>
          <coneGeometry args={[0.2, 0.18, 16, 1, true]} />
        </mesh>
        <mesh position={[0, 0.56, 0]}>
          <sphereGeometry args={[0.05, 12, 12]} />
          <meshStandardMaterial color="#ffd9a0" emissive="#ffb45e" emissiveIntensity={2.4} />
        </mesh>
        <pointLight ref={lampRef} position={[0, 0.55, 0]} color="#ffb45e" intensity={2.2} distance={5} decay={2} />
      </group>
    </group>
  );
}

/** Gentle carriage sway synced to scroll rhythm. */
function SwayGroup({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (ref.current) {
      ref.current.rotation.z = Math.sin(t * 0.9) * 0.006;
      ref.current.rotation.x = Math.sin(t * 0.7 + 1.3) * 0.004;
      ref.current.position.y = Math.sin(t * 1.1) * 0.012;
    }
  });
  return <group ref={ref}>{children}</group>;
}

export function TrainInterior3D() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0.1, 5.2], fov: 40, near: 0.1, far: 40 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
        dpr={[1, 1.5]}
        style={{ position: 'absolute', inset: 0 }}
      >
        <ambientLight intensity={0.7} color="#a8bdd8" />
        <directionalLight position={[0, 2, 6]} intensity={0.9} color="#d8e6ff" />
        <pointLight position={[0, 0.4, 2.5]} intensity={0.8} color="#ffd9a8" distance={8} decay={2} />
        <SwayGroup>
          <Walls />
          <WindowFrame />
          <Curtain />
          <TableSet />
        </SwayGroup>
      </Canvas>
    </div>
  );
}
