import { useEffect, useRef, useMemo, useState } from 'react';
import { useJourneyStore } from '@/state/useJourneyStore';
import { SCENES, type SceneId } from '@/config/scenes.config';

interface SceneTheme {
  id: SceneId;
  name: string;
  palette: {
    primary: string;
    secondary: string;
    accent: string;
    text: string;
    muted: string;
    bg: string;
  };
  typography: {
    titleFont: string;
    bodyFont: string;
    accentFont: string;
  };
  atmosphere: {
    particleType: 'float' | 'drift' | 'shimmer' | 'breathe' | 'ripple';
    particleColor: string;
    particleCount: number;
    gradient: string;
    overlayPattern: string;
  };
  decorative: React.ReactNode;
}

const SCENE_THEMES: Record<SceneId, SceneTheme> = {
  home: {
    id: 'home',
    name: 'Departure',
    palette: {
      primary: '#D9B77E',
      secondary: '#8B7355',
      accent: '#F4D59E',
      text: '#FFF8F0',
      muted: '#C9B8A0',
      bg: '#1a140d',
    },
    typography: {
      titleFont: '"Fraunces", serif',
      bodyFont: '"DM Sans", sans-serif',
      accentFont: '"Caveat", cursive',
    },
    atmosphere: {
      particleType: 'float',
      particleColor: '#F4D59E',
      particleCount: 25,
      gradient: 'radial-gradient(ellipse at center, #2a1d0f 0%, #1a140d 50%, #0d0804 100%)',
      overlayPattern: 'radial-gradient(circle at 20% 80%, rgba(244,213,158,0.08) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(217,183,126,0.06) 0%, transparent 50%)',
    },
    decorative: (
      <>
        <div className="absolute top-[8%] left-[6%]" style={{ fontFamily: 'var(--font-accent)', fontSize: 'clamp(2rem, 5vw, 4rem)', color: 'var(--c-accent)', opacity: 0.6 }}>✦</div>
        <div className="absolute bottom-[8%] right-[6%]" style={{ fontFamily: 'var(--font-accent)', fontSize: 'clamp(2rem, 5vw, 4rem)', color: 'var(--c-accent)', opacity: 0.6 }}>✦</div>
        <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2" style={{ fontFamily: 'var(--font-accent)', fontSize: 'clamp(1rem, 2.5vw, 2rem)', color: 'var(--c-accent)', opacity: 0.3, letterSpacing: '0.5em' }}>departure</div>
      </>
    ),
  },
  about: {
    id: 'about',
    name: 'Alpine Vista',
    palette: {
      primary: '#A9BCD3',
      secondary: '#6B8BA4',
      accent: '#D0E4F0',
      text: '#F0F7FC',
      muted: '#A8C0D8',
      bg: '#0a121a',
    },
    typography: {
      titleFont: '"Fraunces", serif',
      bodyFont: '"DM Sans", sans-serif',
      accentFont: '"Space Mono", monospace',
    },
    atmosphere: {
      particleType: 'drift',
      particleColor: '#E8F4FD',
      particleCount: 40,
      gradient: 'radial-gradient(ellipse at center, #1a2a3a 0%, #0d1a2a 50%, #061018 100%)',
      overlayPattern: 'linear-gradient(180deg, rgba(208,228,240,0.03) 0%, transparent 40%, rgba(169,188,211,0.02) 100%)',
    },
    decorative: (
      <>
        <div className="absolute top-[10%] left-[8%]" style={{ fontFamily: 'var(--font-accent)', fontSize: 'clamp(1.5rem, 3.5vw, 3rem)', color: 'var(--c-accent)', opacity: 0.7, letterSpacing: '0.3em' }}>❄ ❅ ❆</div>
        <div className="absolute bottom-[10%] right-[8%]" style={{ fontFamily: 'var(--font-accent)', fontSize: 'clamp(1.5rem, 3.5vw, 3rem)', color: 'var(--c-accent)', opacity: 0.7, letterSpacing: '0.3em' }}>☁ ☁ ☁</div>
        <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2" style={{ fontFamily: 'var(--font-accent)', fontSize: 'clamp(0.8rem, 2vw, 1.5rem)', color: 'var(--c-accent)', opacity: 0.25, letterSpacing: '0.4em' }}>alpine</div>
      </>
    ),
  },
  skills: {
    id: 'skills',
    name: 'Sunlit Meadow',
    palette: {
      primary: '#F6EBD0',
      secondary: '#D4C4A0',
      accent: '#F0D880',
      text: '#2D2820',
      muted: '#8B7D6B',
      bg: '#faf6ed',
    },
    typography: {
      titleFont: '"Fraunces", serif',
      bodyFont: '"DM Sans", sans-serif',
      accentFont: '"Caveat", cursive',
    },
    atmosphere: {
      particleType: 'shimmer',
      particleColor: '#F0D880',
      particleCount: 35,
      gradient: 'radial-gradient(ellipse at center, #f0e6d0 0%, #e8dcc8 50%, #dcd0b8 100%)',
      overlayPattern: 'radial-gradient(circle at 30% 30%, rgba(240,216,128,0.12) 0%, transparent 60%), radial-gradient(circle at 70% 70%, rgba(212,196,160,0.08) 0%, transparent 60%)',
    },
    decorative: (
      <>
        <div className="absolute top-[10%] left-[6%]" style={{ fontFamily: 'var(--font-accent)', fontSize: 'clamp(1.5rem, 3.5vw, 3rem)', color: 'var(--c-accent)', opacity: 0.8 }}>✧ ✦ ✧</div>
        <div className="absolute bottom-[10%] right-[6%]" style={{ fontFamily: 'var(--font-accent)', fontSize: 'clamp(1.5rem, 3.5vw, 3rem)', color: 'var(--c-accent)', opacity: 0.8 }}>⋆ ☆ ⋆</div>
        <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2" style={{ fontFamily: 'var(--font-accent)', fontSize: 'clamp(0.8rem, 2vw, 1.5rem)', color: 'var(--c-accent)', opacity: 0.3, letterSpacing: '0.4em' }}>meadow</div>
      </>
    ),
  },
  experience: {
    id: 'experience',
    name: 'Forest Canopy',
    palette: {
      primary: '#5E8C4A',
      secondary: '#3D6B2F',
      accent: '#8FD672',
      text: '#F0F8EB',
      muted: '#A8C898',
      bg: '#0a1408',
    },
    typography: {
      titleFont: '"Fraunces", serif',
      bodyFont: '"DM Sans", sans-serif',
      accentFont: '"Special Elite", cursive',
    },
    atmosphere: {
      particleType: 'breathe',
      particleColor: '#8FD672',
      particleCount: 30,
      gradient: 'radial-gradient(ellipse at center, #1a2a18 0%, #0d1a0a 50%, #060d05 100%)',
      overlayPattern: 'repeating-linear-gradient(45deg, transparent, transparent 2px, rgba(143,214,114,0.015) 2px, rgba(143,214,114,0.015) 4px)',
    },
    decorative: (
      <>
        <div className="absolute top-[8%] left-[7%]" style={{ fontFamily: 'var(--font-accent)', fontSize: 'clamp(1.5rem, 3.5vw, 3rem)', color: 'var(--c-accent)', opacity: 0.7 }}>🍃 𖠿 🍂</div>
        <div className="absolute bottom-[8%] right-[7%]" style={{ fontFamily: 'var(--font-accent)', fontSize: 'clamp(1.5rem, 3.5vw, 3rem)', color: 'var(--c-accent)', opacity: 0.7 }}>𖠿 🍃 𖠿</div>
        <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2" style={{ fontFamily: 'var(--font-accent)', fontSize: 'clamp(0.8rem, 2vw, 1.5rem)', color: 'var(--c-accent)', opacity: 0.25, letterSpacing: '0.4em' }}>canopy</div>
      </>
    ),
  },
  projects: {
    id: 'projects',
    name: 'Desert Dunes',
    palette: {
      primary: '#F2A541',
      secondary: '#C47828',
      accent: '#FFD47A',
      text: '#FFF5E8',
      muted: '#D4A870',
      bg: '#1a1208',
    },
    typography: {
      titleFont: '"Fraunces", serif',
      bodyFont: '"DM Sans", sans-serif',
      accentFont: '"Space Mono", monospace',
    },
    atmosphere: {
      particleType: 'ripple',
      particleColor: '#F2A541',
      particleCount: 35,
      gradient: 'radial-gradient(ellipse at center, #2a1a08 0%, #1a1006 50%, #0d0803 100%)',
      overlayPattern: 'radial-gradient(ellipse at center, rgba(242,165,65,0.06) 0%, transparent 70%)',
    },
    decorative: (
      <>
        <div className="absolute top-[12%] left-[5%]" style={{ fontFamily: 'var(--font-accent)', fontSize: 'clamp(1.5rem, 3.5vw, 3rem)', color: 'var(--c-accent)', opacity: 0.7 }}>◈ ◉ ◈</div>
        <div className="absolute bottom-[12%] right-[5%]" style={{ fontFamily: 'var(--font-accent)', fontSize: 'clamp(1.5rem, 3.5vw, 3rem)', color: 'var(--c-accent)', opacity: 0.7 }}>◆ ◇ ◆</div>
        <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2" style={{ fontFamily: 'var(--font-accent)', fontSize: 'clamp(0.8rem, 2vw, 1.5rem)', color: 'var(--c-accent)', opacity: 0.25, letterSpacing: '0.4em' }}>dunes</div>
      </>
    ),
  },
  memories: {
    id: 'memories',
    name: 'Coastal Twilight',
    palette: {
      primary: '#2FD6E6',
      secondary: '#1A9BB8',
      accent: '#80F0FF',
      text: '#F0FDFF',
      muted: '#88E0EC',
      bg: '#06141a',
    },
    typography: {
      titleFont: '"Fraunces", serif',
      bodyFont: '"DM Sans", sans-serif',
      accentFont: '"Caveat", cursive',
    },
    atmosphere: {
      particleType: 'shimmer',
      particleColor: '#80F0FF',
      particleCount: 35,
      gradient: 'radial-gradient(ellipse at center, #0a2a35 0%, #061a22 50%, #030d12 100%)',
      overlayPattern: 'linear-gradient(135deg, rgba(47,214,230,0.04) 0%, transparent 50%, rgba(128,240,255,0.03) 100%)',
    },
    decorative: (
      <>
        <div className="absolute top-[12%] left-[6%]" style={{ fontFamily: 'var(--font-accent)', fontSize: 'clamp(1.5rem, 3.5vw, 3rem)', color: 'var(--c-accent)', opacity: 0.8 }}>⟠ ⟡ ⟠</div>
        <div className="absolute bottom-[12%] right-[6%]" style={{ fontFamily: 'var(--font-accent)', fontSize: 'clamp(1.5rem, 3.5vw, 3rem)', color: 'var(--c-accent)', opacity: 0.8 }}>✦ ⋆ ✦</div>
        <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2" style={{ fontFamily: 'var(--font-accent)', fontSize: 'clamp(0.8rem, 2vw, 1.5rem)', color: 'var(--c-accent)', opacity: 0.3, letterSpacing: '0.4em' }}>twilight</div>
      </>
    ),
  },
  contact: {
    id: 'contact',
    name: 'Final Station',
    palette: {
      primary: '#F0B866',
      secondary: '#C88D44',
      accent: '#FFE0A0',
      text: '#FFF8F0',
      muted: '#D4B890',
      bg: '#1a140d',
    },
    typography: {
      titleFont: '"Fraunces", serif',
      bodyFont: '"DM Sans", sans-serif',
      accentFont: '"Caveat", cursive',
    },
    atmosphere: {
      particleType: 'float',
      particleColor: '#FFE0A0',
      particleCount: 20,
      gradient: 'radial-gradient(ellipse at center, #2a1f0d 0%, #1a1208 50%, #0d0a04 100%)',
      overlayPattern: 'radial-gradient(circle at 50% 50%, rgba(255,224,160,0.05) 0%, transparent 70%)',
    },
    decorative: (
      <>
        <div className="absolute top-[8%] left-[5%]" style={{ fontFamily: 'var(--font-accent)', fontSize: 'clamp(2rem, 5vw, 4rem)', color: 'var(--c-accent)', opacity: 0.6 }}>✉ ✦ ✉</div>
        <div className="absolute bottom-[8%] right-[5%]" style={{ fontFamily: 'var(--font-accent)', fontSize: 'clamp(2rem, 5vw, 4rem)', color: 'var(--c-accent)', opacity: 0.6 }}>✦ ✉ ✦</div>
        <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2" style={{ fontFamily: 'var(--font-accent)', fontSize: 'clamp(1rem, 2.5vw, 2rem)', color: 'var(--c-accent)', opacity: 0.3, letterSpacing: '0.5em' }}>arrival</div>
      </>
    ),
  },
};

interface Particle {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  size: number;
  speed: number;
  opacity: number;
  phase: number;
  phaseSpeed: number;
  type: string;
}

function generateParticles(theme: SceneTheme): Particle[] {
  const particles: Particle[] = [];
  const { particleCount: count, particleType: type } = theme.atmosphere;
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * 100,
      y: Math.random() * 100,
      baseX: Math.random() * 100,
      baseY: Math.random() * 100,
      size: Math.random() * 2.5 + 0.8,
      speed: Math.random() * 0.3 + 0.05,
      opacity: Math.random() * 0.5 + 0.15,
      phase: Math.random() * Math.PI * 2,
      phaseSpeed: (Math.random() - 0.5) * 0.015,
      type,
    });
  }
  return particles;
}

function ParticleLayer({ theme, progress }: { theme: SceneTheme; progress: number }) {
  const particlesRef = useRef<Particle[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    particlesRef.current = generateParticles(theme);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme.id]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const px = window.devicePixelRatio;
      canvas.width = canvas.offsetWidth * px;
      canvas.height = canvas.offsetHeight * px;
      ctx!.scale(px, px);
    };
    resize();
    window.addEventListener('resize', resize);

    let raf = 0;
    const animate = (t: number) => {
      raf = requestAnimationFrame(animate);
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      ctx!.clearRect(0, 0, w, h);

      const easeProgress = progress < 0.5 ? progress * 2 : 1;

      particlesRef.current.forEach((p) => {
        let px = p.x;
        let py = p.y;

        switch (theme.atmosphere.particleType) {
          case 'float': {
            px = (p.baseX + Math.sin(t * 0.0008 + p.phase) * 8) % w;
            py = (p.baseY + Math.cos(t * 0.0006 + p.phase) * 6 - t * p.speed * 0.02) % h;
            if (py < 0) py += h;
            break;
          }
          case 'drift': {
            px = (p.baseX + Math.sin(t * 0.0005 + p.phase) * 15) % w;
            py = (p.baseY - t * p.speed * 0.015) % h;
            if (py < 0) py += h;
            break;
          }
          case 'shimmer': {
            px = (p.baseX + Math.sin(t * 0.0012 + p.phase) * 5) % w;
            py = (p.baseY + Math.cos(t * 0.0009 + p.phase) * 5) % h;
            break;
          }
          case 'breathe': {
            const breathe = Math.sin(t * 0.0007 + p.phase) * 0.5 + 0.5;
            px = (p.baseX + Math.sin(t * 0.0006 + p.phase) * 10 * breathe) % w;
            py = (p.baseY + Math.cos(t * 0.0005 + p.phase) * 8 * breathe) % h;
            break;
          }
          case 'ripple': {
            const ripple = Math.sin(t * 0.001 + p.baseX * 0.02 + p.phase) * 0.5 + 0.5;
            px = (p.baseX + Math.sin(t * 0.0008 + p.phase) * 12 * ripple) % w;
            py = (p.baseY - t * p.speed * 0.01 + Math.cos(t * 0.0007 + p.phase) * 4 * ripple) % h;
            if (py < 0) py += h;
            break;
          }
        }

        p.phase += p.phaseSpeed;

        ctx!.save();
        ctx!.translate(px, py);
        ctx!.globalAlpha = p.opacity * easeProgress;
        ctx!.fillStyle = theme.atmosphere.particleColor;

        const s = p.size;
        switch (theme.atmosphere.particleType) {
          case 'float':
          case 'drift':
            ctx!.beginPath();
            ctx!.arc(0, 0, s, 0, Math.PI * 2);
            ctx!.fill();
            break;
          case 'shimmer': {
            ctx!.beginPath();
            for (let j = 0; j < 4; j++) {
              const angle = (j * Math.PI) / 2 + t * 0.001;
              ctx!.lineTo(Math.cos(angle) * s, Math.sin(angle) * s);
              ctx!.lineTo(Math.cos(angle + Math.PI / 4) * s * 0.35, Math.sin(angle + Math.PI / 4) * s * 0.35);
            }
            ctx!.closePath();
            ctx!.fill();
            break;
          }
          case 'breathe': {
            ctx!.beginPath();
            ctx!.ellipse(0, 0, s, s * 0.6, Math.sin(t * 0.001 + p.phase), 0, Math.PI * 2);
            ctx!.fill();
            break;
          }
          case 'ripple': {
            const rippleVal = Math.sin(t * 0.001 + p.baseX * 0.02 + p.phase) * 0.5 + 0.5;
            ctx!.beginPath();
            ctx!.arc(0, 0, s * (0.5 + rippleVal * 0.5), 0, Math.PI * 2);
            ctx!.fill();
            break;
          }
        }
        ctx!.restore();
      });
    };
    raf = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [theme, progress]);

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" style={{ opacity: 0.9 }} />;
}

function WindowPortal({ progress, theme, children }: { progress: number; theme: SceneTheme; children: React.ReactNode }) {
  const portalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = portalRef.current;
    if (!el) return;

    const p = progress;
    let scale: number;
    let opacity: number;
    let blur = 0;
    let borderOpacity: number;

    if (p < 0.15) {
      scale = 1 + p * 2;
      opacity = p / 0.15 * 0.3;
    } else if (p < 0.35) {
      const local = (p - 0.15) / 0.2;
      scale = 1.3 + local * 15;
      opacity = 0.3 + local * 0.7;
    } else if (p < 0.65) {
      const local = (p - 0.35) / 0.3;
      scale = 16 + local * 24;
      opacity = 1;
    } else if (p < 0.85) {
      const local = (p - 0.65) / 0.2;
      scale = 40 + local * 10;
      opacity = 1 - local * 0.3;
      blur = local * 20;
    } else {
      const local = (p - 0.85) / 0.15;
      scale = 50 + local * 10;
      opacity = 0.7 - local * 0.7;
      blur = 20 + local * 30;
    }

    el.style.transform = `scale(${scale})`;
    el.style.opacity = opacity.toString();
    el.style.filter = `blur(${blur}px)`;

    const borderEl = el.querySelector('.portal-border') as HTMLElement;
    if (borderEl) {
      borderOpacity = p < 0.3 ? p / 0.3 : p > 0.7 ? (1 - p) / 0.3 : 1;
      borderEl.style.opacity = borderOpacity.toString();
      borderEl.style.boxShadow = `
        0 0 ${40 + scale * 0.5}px ${theme.palette.primary}44,
        inset 0 0 ${60 + scale * 0.3}px ${theme.palette.accent}22,
        0 0 0 1px ${theme.palette.accent}${Math.round(borderOpacity * 255).toString(16).padStart(2, '0')}
      `;
    }
  }, [progress, theme]);

  return (
    <div
      ref={portalRef}
      className="absolute inset-0 overflow-hidden"
      style={{
        borderRadius: 'clamp(1rem, 3vw, 2rem)',
        transformOrigin: 'center center',
      }}
    >
      <div className="absolute inset-0" style={{ transformOrigin: 'center center' }}>
        {children}
      </div>

      <div className="portal-border absolute inset-0 pointer-events-none" style={{
        borderRadius: 'clamp(1rem, 3vw, 2rem)',
        background: `radial-gradient(ellipse at center, transparent 40%, ${theme.palette.primary}11 80%)`,
        mixBlendMode: 'screen',
      }} />

      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.02'/%3E%3C/svg%3E")`,
        opacity: 0.4,
        mixBlendMode: 'overlay',
      }} />
    </div>
  );
}

interface AnimatedTextProps extends React.HTMLAttributes<HTMLDivElement> {
  text: string;
  delay?: number;
  duration?: number;
  ease?: string;
  stagger?: number;
}

function AnimatedText({
  text,
  delay = 0,
  duration = 0.8,
  ease = 'expo.out',
  style = {},
  className = '',
  stagger = 0,
  children: _children,
  ...props
}: AnimatedTextProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [words, setWords] = useState<string[]>([]);

  useEffect(() => {
    setWords(text.split(' '));
  }, [text]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    gsap.fromTo(el,
      { opacity: 0, y: 30, filter: 'blur(8px)' },
      {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration,
        ease,
        delay,
        stagger: stagger ? { each: stagger, from: 'start' } : undefined,
      }
    );
  }, [delay, duration, ease, stagger]);

  return (
    <div ref={ref} className={className} style={style} {...props}>
      {words.map((word, i) => (
        <span key={i} style={{ display: 'inline-block', marginRight: i < words.length - 1 ? '0.25em' : 0 }}>
          {word}
        </span>
      ))}
    </div>
  );
}

import gsap from 'gsap';

function SceneContent({ theme, progress }: { theme: SceneTheme; progress: number }) {
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    const p = progress;
    let opacity: number;
    let y: number;
    let scale: number;

    if (p < 0.5) {
      opacity = 0;
      y = 60;
      scale = 0.92;
    } else if (p < 0.75) {
      const local = (p - 0.5) / 0.25;
      opacity = local;
      y = (1 - local) * 60;
      scale = 0.92 + local * 0.08;
    } else {
      opacity = 1;
      y = 0;
      scale = 1;
    }

    el.style.opacity = opacity.toString();
    el.style.transform = `translateY(${y}px) scale(${scale})`;
  }, [progress]);

  const copy = useMemo(() => {
    const contents: Record<SceneId, { label: string; title: string; subtitle: string; body: string; quote: string }> = {
      home: {
        label: 'STATION ONE',
        title: 'Departure',
        subtitle: 'Every journey begins with a single step onto the platform',
        body: 'Welcome aboard the Portfolio Express. This train carries stories, skills, and memories across landscapes of code and creativity. Each station reveals a new chapter.',
        quote: '"The journey of a thousand miles begins with one step." — Lao Tzu',
      },
      about: {
        label: 'STATION TWO',
        title: 'Alpine Vista',
        subtitle: 'Peaks climbed, valleys crossed, horizons expanded',
        body: 'Software engineer crafting digital experiences since 2019. Passionate about clean architecture, delightful interfaces, and the poetry of well-written code. Based in the mountains, working with teams worldwide.',
        quote: '"Code is poetry written for machines and read by humans."',
      },
      skills: {
        label: 'STATION THREE',
        title: 'Sunlit Meadow',
        subtitle: 'Tools of the trade, honed in the light of practice',
        body: 'TypeScript • React • Node.js • Python • Three.js • WebGL • PostgreSQL • AWS • Docker • GraphQL • Testing • CI/CD. Always learning, always building.',
        quote: '"Mastery is not a destination but a manner of traveling."',
      },
      experience: {
        label: 'STATION FOUR',
        title: 'Forest Canopy',
        subtitle: 'Deep roots, growing branches, seasonal growth',
        body: 'Senior Engineer at TechCorp (2022–present) — Leading frontend architecture. Full Stack at StartupXYZ (2019–2022) — Built products from 0 to 1. Open source contributor. Mentor. Speaker.',
        quote: '"Growth happens in the canopy, where light meets leaf."',
      },
      projects: {
        label: 'STATION FIVE',
        title: 'Desert Dunes',
        subtitle: 'Structures risen from sand, shaped by wind and time',
        body: 'Voyager — Real-time collaborative editor. Nexus — Distributed task orchestrator. Lumen — Lightweight 3D engine. Atlas — Design system for teams. Each project a dune, unique in form.',
        quote: '"Great things are built grain by grain."',
      },
      memories: {
        label: 'STATION SIX',
        title: 'Coastal Twilight',
        subtitle: 'Reflections on water, moments caught in amber light',
        body: 'Hackathon wins. Late-night debugging breakthroughs. First production deploy. Mentoring junior devs. Conference talks. The memories that define a career are not in the code, but in the connections.',
        quote: '"We remember not the syntax, but the moments it created."',
      },
      contact: {
        label: 'STATION SEVEN',
        title: 'Final Station',
        subtitle: 'The journey pauses, but the tracks continue onward',
        body: 'Ready for the next adventure. Open to roles, collaborations, and conversations. Let\'s build something remarkable together.',
        quote: '"Every ending is a new beginning in disguise."',
      },
    };
    return contents[theme.id];
  }, [theme.id]);

  const p = progress;
  const textDelay = p > 0.55 ? (p - 0.55) / 0.25 * 0.3 : 0;

  return (
    <div
      ref={contentRef}
      className="absolute inset-0 flex flex-col items-center justify-center px-[5%] pointer-events-none"
      style={{
        fontFamily: theme.typography.bodyFont,
        color: theme.palette.text,
        textAlign: 'center',
      }}
    >
      <div className="mb-6" style={{ fontFamily: theme.typography.accentFont, fontSize: 'clamp(0.75rem, 2vw, 1.25rem)', color: theme.palette.accent, letterSpacing: '0.4em', textTransform: 'uppercase', opacity: 0.8 }}>
        {copy.label}
      </div>

      <AnimatedText
        text={theme.name.toUpperCase()}
        delay={0.1 + textDelay}
        duration={0.6}
        ease="expo.out"
        stagger={0.08}
        className="mb-4"
        style={{
          fontFamily: theme.typography.accentFont,
          fontSize: 'clamp(1.5rem, 4vw, 3rem)',
          fontWeight: 300,
          lineHeight: 1.1,
          letterSpacing: '0.15em',
          color: theme.palette.accent,
        }}
      />

      <AnimatedText
        text={copy.title}
        delay={0.15 + textDelay}
        duration={0.7}
        ease="expo.out"
        stagger={0.06}
        className="mb-6"
        style={{
          fontFamily: theme.typography.titleFont,
          fontSize: 'clamp(2.5rem, 6vw, 5.5rem)',
          fontWeight: 300,
          lineHeight: 1.05,
          letterSpacing: '-0.02em',
          color: theme.palette.text,
        }}
      />

      <AnimatedText
        text={copy.subtitle}
        delay={0.25 + textDelay}
        duration={0.6}
        ease="expo.out"
        stagger={0.04}
        className="mb-8 max-w-3xl"
        style={{
          fontSize: 'clamp(1rem, 2.2vw, 1.4rem)',
          lineHeight: 1.6,
          color: theme.palette.muted,
        }}
      />

      <AnimatedText
        text={copy.body}
        delay={0.35 + textDelay}
        duration={0.7}
        ease="expo.out"
        stagger={0.03}
        className="mb-10 max-w-2xl"
        style={{
          fontSize: 'clamp(0.95rem, 1.8vw, 1.2rem)',
          lineHeight: 1.8,
          color: theme.palette.text,
        }}
      />

      <AnimatedText
        text={copy.quote}
        delay={0.5 + textDelay}
        duration={0.8}
        ease="expo.out"
        className="max-w-xl"
        style={{
          fontFamily: theme.typography.accentFont,
          fontSize: 'clamp(1rem, 2.2vw, 1.4rem)',
          lineHeight: 1.5,
          color: theme.palette.accent,
          fontStyle: 'italic',
          borderLeft: `3px solid ${theme.palette.accent}`,
          paddingLeft: 'clamp(1rem, 2vw, 2rem)',
          textAlign: 'left',
        }}
      />
    </div>
  );
}

export function StationTransition() {
  const store = useJourneyStore();
  const seg = store.segment;
  const timeRef = useRef(0);
  const [theme, setTheme] = useState<SceneTheme>(SCENE_THEMES.home);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      timeRef.current += 1/60;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (seg?.type === 'transition') {
      const destIndex = Math.min(seg.index + 1, SCENES.length - 1);
      const destId = SCENES[destIndex].id as SceneId;
      setTheme(SCENE_THEMES[destId]);
    }
  }, [seg]);

  if (!seg || seg.type !== 'transition') {
    return null;
  }

  const progress = seg.progress;
  const destScene = SCENES[Math.min(seg.index + 1, SCENES.length - 1)];
  const videoSrc = `/media/video/${destScene.id}.mp4`;

  const bgStyle = {
    background: theme.atmosphere.gradient,
    opacity: progress < 0.1 ? progress / 0.1 : progress > 0.9 ? (1 - progress) / 0.1 : 1,
  };

  const videoOpacity = progress < 0.2 ? 0 : progress < 0.4 ? (progress - 0.2) / 0.2 : progress > 0.8 ? (1 - progress) / 0.2 : 1;
  const videoScale = 1 + progress * 0.3;
  const videoBrightness = 1 - progress * 0.2;
  const videoContrast = 1 + progress * 0.15;

  const overlayOpacity = progress < 0.3 ? progress / 0.3 : progress > 0.7 ? (1 - progress) / 0.3 : 1;

  return (
    <div className="pointer-events-none absolute inset-0 z-[70]" aria-hidden="true" style={bgStyle}>
      <div className="absolute inset-0" style={{
        background: theme.atmosphere.overlayPattern,
        opacity: overlayOpacity,
        mixBlendMode: 'soft-light',
      }} />

      <video
        className="absolute inset-0 w-full h-full object-cover"
        src={videoSrc}
        muted
        playsInline
        loop
        preload="auto"
        style={{
          opacity: videoOpacity,
          filter: `brightness(${videoBrightness}) contrast(${videoContrast}) saturate(${1 + progress * 0.1})`,
          transform: `scale(${videoScale})`,
          transformOrigin: 'center center',
        }}
      />

      <WindowPortal progress={progress} theme={theme}>
        <div className="absolute inset-0 flex items-center justify-center">
          <ParticleLayer theme={theme} progress={progress} />
        </div>
      </WindowPortal>

      <SceneContent theme={theme} progress={progress} />

      {theme.decorative}

      <div className="absolute bottom-[6%] left-1/2 -translate-x-1/2 flex gap-3 pointer-events-auto" style={{
        opacity: progress > 0.55 ? Math.min(1, (progress - 0.55) / 0.2) : 0,
        transform: `translateX(-50%) translateY(${progress > 0.55 ? 0 : 20}px)`,
        transition: 'opacity 0.3s ease, transform 0.4s ease',
      }}>
        {SCENES.slice(0, seg.index + 2).map((s, i) => (
          <button
            key={s.id}
            onClick={() => store.navigate(i)}
            className="w-2.5 h-2.5 rounded-full transition-all duration-500 ease-out"
            style={{
              background: i === seg.index + 1 ? theme.palette.accent : theme.palette.muted,
              transform: i === seg.index + 1 ? 'scale(1.6)' : 'scale(1)',
              boxShadow: i === seg.index + 1 ? `0 0 20px ${theme.palette.accent}88, 0 0 40px ${theme.palette.accent}44` : 'none',
              border: i === seg.index + 1 ? `2px solid ${theme.palette.accent}` : 'none',
            }}
            aria-label={`Go to ${s.navLabel}`}
          />
        ))}
      </div>
    </div>
  );
}