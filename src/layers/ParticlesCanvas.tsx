import { useEffect, useRef } from 'react';
import { useJourneyStore } from '@/state/useJourneyStore';
import { SCENES, type ParticleType } from '@/config/scenes.config';

interface P {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  seed: number;
}

const MAX = 400;

const spawnFor: Record<ParticleType, (w: number, h: number, p: P) => void> = {
  none: () => undefined,
  dust: (w, h, p) => {
    p.x = Math.random() * w;
    p.y = Math.random() * h;
    p.vx = (Math.random() - 0.5) * 0.15;
    p.vy = (Math.random() - 0.5) * 0.1 - 0.02;
    p.size = 1 + Math.random() * 2;
    p.alpha = 0.15 + Math.random() * 0.3;
  },
  snow: (w, h, p) => {
    p.x = Math.random() * w;
    p.y = Math.random() * h - h;
    p.vx = (Math.random() - 0.5) * 0.3 - 0.15; // slight wind angle
    p.vy = 0.4 + Math.random() * 0.9; // bigger = faster (parallax)
    p.size = 1 + Math.random() * 3;
    p.alpha = 0.4 + Math.random() * 0.4;
  },
  rain: (w, h, p) => {
    p.x = Math.random() * (w + 200) - 100;
    p.y = Math.random() * (h + 200) - 200;
    p.vx = -2.2 - Math.random();
    p.vy = 7 + Math.random() * 5;
    p.size = 1;
    p.alpha = 0.25 + Math.random() * 0.3;
  },
  pollen: (w, h, p) => {
    p.x = Math.random() * w;
    p.y = h + Math.random() * 100;
    p.vx = (Math.random() - 0.5) * 0.2;
    p.vy = -(0.15 + Math.random() * 0.3);
    p.size = 1 + Math.random() * 2;
    p.alpha = 0.2 + Math.random() * 0.35;
  },
  glints: (w, h, p) => {
    p.x = w * (0.55 + Math.random() * 0.4);
    p.y = Math.random() * h * 0.5;
    p.vx = 0;
    p.vy = 0;
    p.size = 2 + Math.random() * 3;
    p.alpha = 0;
  },
  drizzle: (w, h, p) => {
    p.x = Math.random() * (w + 100) - 50;
    p.y = Math.random() * (h + 100) - 100;
    p.vx = -1.2 - Math.random() * 0.6;
    p.vy = 3 + Math.random() * 2;
    p.size = 1;
    p.alpha = 0.15 + Math.random() * 0.2;
  },
};

export function ParticlesCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const pool: P[] = [];
    for (let i = 0; i < MAX; i++) {
      pool.push({ x: 0, y: 0, vx: 0, vy: 0, size: 1, alpha: 0, seed: Math.random() * 100 });
    }

    let activeType: ParticleType = 'none';
    let activeCount = 0;
    let quality = 1; // 1 = full, 0.6 = reduced, 0.35 = low
    let frameAcc = 0;
    let frameCount = 0;
    let lastQualityCheck = performance.now();
    let lastTs = performance.now();
    let prevFrameTs = performance.now();

    const tick = (ts: number) => {
      raf = requestAnimationFrame(tick);
      const st = useJourneyStore.getState();
      const seg = st.segment;
      if (!seg || document.hidden) {
        prevFrameTs = ts;
        return;
      }

      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      const idx = seg.type === 'intro' ? 0 : Math.max(0, Math.min(seg.index, SCENES.length - 1));
      const scene = SCENES[idx];
      const targetType = scene.particles.type;
      const baseIntensity = scene.particles.intensity;

      // transition: intensity -> 0 at 50% and back
      let transScale = 1;
      if (seg.type === 'transition') {
        const tp = seg.progress;
        transScale = tp < 0.35 || tp > 0.65 ? 1 : Math.abs(tp - 0.5) * 2;
      }
      const intensity = st.reducedMotion ? 0 : baseIntensity * transScale;

      // retarget particle count/type when needed
      const want = Math.round(MAX * intensity * quality);
      if (targetType !== activeType || Math.abs(want - activeCount) > 8) {
        activeType = targetType;
        activeCount = want;
        let spawned = 0;
        for (const p of pool) {
          if (spawned < activeCount) {
            spawnFor[targetType](w, h, p);
            spawned++;
          } else {
            p.alpha = 0;
          }
        }
      }

      // adaptive quality: if frame time > 20ms for 2s, step down
      frameAcc += ts - prevFrameTs;
      frameCount++;
      prevFrameTs = ts;
      if (ts - lastQualityCheck > 2000) {
        const avg = frameAcc / Math.max(1, frameCount);
        if (avg > 20 && quality > 0.35) {
          quality = Math.max(0.35, quality - 0.3);
          // respawn at new count
          activeCount = -1;
        } else if (avg < 14 && quality < 1) {
          quality = Math.min(1, quality + 0.2);
          activeCount = -1;
        }
        frameAcc = 0;
        frameCount = 0;
        lastQualityCheck = ts;
      }

      ctx.clearRect(0, 0, w, h);
      if (intensity <= 0.001 || activeCount <= 0) return;

      const vel = st.scrollVelocity;
      const wind = Math.max(-3, Math.min(3, vel * 30));
      const t = ts / 1000;

      ctx.lineWidth = 1;
      for (let i = 0; i < activeCount; i++) {
        const p = pool[i];
        if (p.alpha <= 0 && activeType !== 'glints') continue;

        // integrate
        if (activeType === 'pollen') {
          p.x += p.vx + Math.sin(t * 1.5 + p.seed) * 0.3;
          p.y += p.vy;
        } else if (activeType === 'glints') {
          // flicker in place
          p.alpha = Math.max(0, Math.sin(t * 2.2 + p.seed * 7) * Math.sin(t * 0.9 + p.seed)) * 0.9;
          if (p.alpha <= 0.01) continue;
        } else {
          p.x += p.vx + wind * (activeType === 'rain' || activeType === 'drizzle' ? 0.4 : 0.05);
          p.y += p.vy * (0.7 + quality);
        }

        // wrap
        if (p.y > h + 20) { p.y = -20; p.x = Math.random() * (w + 200) - 100; }
        if (p.y < -30) { p.y = h + 10; }
        if (p.x > w + 30) p.x = -30;
        if (p.x < -30) p.x = w + 30;

        const a = p.alpha * intensity;
        if (activeType === 'rain' || activeType === 'drizzle') {
          ctx.strokeStyle = `rgba(200,220,235,${a * 0.6})`;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 2.2, p.y - p.vy * 2.2);
          ctx.stroke();
        } else if (activeType === 'glints') {
          // 4-point sparkle
          const s = p.size;
          ctx.strokeStyle = `rgba(255,240,200,${a})`;
          ctx.beginPath();
          ctx.moveTo(p.x - s, p.y); ctx.lineTo(p.x + s, p.y);
          ctx.moveTo(p.x, p.y - s); ctx.lineTo(p.x, p.y + s);
          ctx.stroke();
        } else {
          ctx.fillStyle =
            activeType === 'snow'
              ? `rgba(240,246,252,${a})`
              : activeType === 'pollen'
                ? `rgba(230,240,180,${a})`
                : `rgba(255,235,200,${a * 0.7})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (activeType === 'snow' ? p.vy / 1.3 : 1), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      void dt;
    };

    let raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0"
      aria-hidden="true"
    />
  );
}
