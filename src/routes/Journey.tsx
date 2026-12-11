import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useJourneyStore } from '@/state/useJourneyStore';
import { createScrollEngine, type ScrollEngineHandle } from '@/engine/ScrollEngine';
import { computeSway, railJitter } from '@/engine/sway';
import { syncPreload } from '@/engine/preload';
import { SCENES } from '@/config/scenes.config';
import { audio } from '@/audio/AudioManager';
import { VideoLayer } from '@/layers/VideoLayer';
import { Atmosphere } from '@/layers/Atmosphere';
import { ParticlesCanvas } from '@/layers/ParticlesCanvas';
import { GlassShader } from '@/layers/GlassShader';
import { CarriageFrame } from '@/layers/CarriageFrame';
import { GrainVignette } from '@/layers/GrainVignette';
import { Home } from '@/scenes/Home';
import { About } from '@/scenes/About';
import { Skills } from '@/scenes/Skills';
import { Experience } from '@/scenes/Experience';
import { Projects } from '@/scenes/Projects';
import { Memories } from '@/scenes/Memories';
import { Contact } from '@/scenes/Contact';
import { Nav } from '@/ui/Nav';
import { PassportTracker } from '@/ui/PassportTracker';
import { SkipButton } from '@/ui/SkipButton';
import { SoundToggle } from '@/ui/SoundToggle';
import { Loader } from '@/ui/Loader';
import { TransitionOverlay } from '@/ui/TransitionOverlay';
import { DebugHud } from '@/ui/DebugHud';

const SCENE_COMPONENTS = [Home, About, Skills, Experience, Projects, Memories, Contact];

export function Journey() {
  const [engine, setEngine] = useState<ScrollEngineHandle | null>(null);
  const reducedMotion = useJourneyStore((s) => s.reducedMotion);
  const [booted, setBooted] = useState(false);
  const spacerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<HTMLDivElement>(null); // L0-L3 sway group
  const frameRef = useRef<HTMLDivElement>(null); // L4
  const contentRef = useRef<HTMLDivElement>(null); // L5
  const mouse = useRef({ x: 0, y: 0 });
  const hashDone = useRef(false);

  // create scroll engine once
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const eng = createScrollEngine();
    setEngine(eng);
    return () => eng.destroy();
  }, []);

  // spacer height + deep link on mount
  useEffect(() => {
    if (!engine) return;
    const applyHeight = () => {
      if (spacerRef.current) {
        spacerRef.current.style.height = `${engine.layout.totalHeightPx}px`;
      }
    };
    applyHeight();
    window.addEventListener('resize', applyHeight);

    // deep link: /#about etc.
    if (!hashDone.current) {
      hashDone.current = true;
      const hash = window.location.hash.replace('#', '') as (typeof SCENES)[number]['id'] | '';
      const idx = SCENES.findIndex((s) => s.id === hash);
      if (idx > 0) {
        // jump immediately (no animation) to scene start
        engine.scrollToProgress(engine.layout.sceneStart[idx]);
      }
    }
    return () => window.removeEventListener('resize', applyHeight);
  }, [engine]);

  // mouse parallax input
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  // camera rig: sway + parallax + jitter, one rAF
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const st = useJourneyStore.getState();
      const seg =st.segment;
      const t = (performance.now() - t0) / 1000;
      const energy = Math.min(1, Math.abs(st.scrollVelocity) * 25);

      if (!st.reducedMotion) {
        const sway = computeSway(t, energy);
        if (rigRef.current) {
          rigRef.current.style.transform = `translate3d(${sway.x}px, ${sway.y}px, 0) rotate(${sway.rot}deg)`;
        }
        // mouse parallax: L0 +4px, L4 +12px, L5 +3px (inside rig for L0)
        const mx = mouse.current.x;
        const my = mouse.current.y;
        if (rigRef.current) {
          const base = rigRef.current.style.transform;
          void base;
        }
        if (frameRef.current) {
          frameRef.current.style.transform = `translate3d(${mx * -12}px, ${my * -8}px, 0)`;
        }
        if (contentRef.current) {
          contentRef.current.style.transform = `translate3d(${mx * -3}px, ${my * -2}px, 0)`;
        }
        // rail jitter on frame, strongest when faster
        const j = railJitter(t, Math.min(1, Math.abs(st.scrollVelocity) * 20));
        if (frameRef.current) {
          const px = mx * -12;
          const py = my * -8;
          frameRef.current.style.transform = `translate3d(${px + j.x}px, ${py + j.y}px, 0)`;
        }
      } else {
        if (rigRef.current) rigRef.current.style.transform = '';
        if (frameRef.current) frameRef.current.style.transform = '';
        if (contentRef.current) contentRef.current.style.transform = '';
      }
      // audio rail follows velocity
      audio.updateRail(st.scrollVelocity);
      // ambience follows scene
      if (seg && st.booted) {
        const target = seg.type === 'transition' ? Math.min(seg.index + 1, 6) : seg.index;
        audio.applyAmbience(target);
      }
      syncPreload();
      void seg;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // fast travel: compressed 1400ms tunnel, jump at peak darkness
  const fastTravel = (index: number) => {
    if (!engine) return;
    const st = useJourneyStore.getState();
    if (st.fastTravelTarget !== null) return;
    if (index === st.sceneIndex) return;

    audio.playFx('whoosh');
    useJourneyStore.setState({
      phase: 'fast-travel',
      fastTravelTarget: index,
      fastTravelP: 0,
    });

    const proxy = { p: 0 };
    const jumped = { done: false };
    gsap.to(proxy, {
      p: 1,
      duration: 1.4,
      ease: 'power1.inOut',
      onUpdate: () => {
        useJourneyStore.setState({ fastTravelP: proxy.p });
        if (!jumped.done && proxy.p >= 0.5) {
          jumped.done = true;
          const y = engine.layout.sceneStart[index];
          engine.scrollToProgress(y);
          history.replaceState(null, '', `#${SCENES[index].id}`);
          audio.playFx('brakes');
        }
      },
      onComplete: () => {
        useJourneyStore.setState({ phase: 'scene', fastTravelTarget: null, fastTravelP: 0 });
      },
    });
  };

  const board = () => {
    setBooted(true);
    useJourneyStore.setState({ booted: true, phase: 'scene' });
    // the Board click is a user gesture — kick every video now
    document.querySelectorAll('video').forEach((v) => v.play().catch(() => undefined));
    // start at home scene top
    engine?.scrollToProgress(0);
  };

  const totalVh = engine ? engine.layout.totalHeightPx / window.innerHeight : 2760;

  return (
    <div className="relative">
      {/* scroll-distance spacer */}
      <div ref={spacerRef} style={{ height: `${totalVh * 100}vh` }} aria-hidden="true" />

      {/* fixed stage */}
      <div ref={stageRef} className="pointer-events-none fixed inset-0 overflow-hidden">
        {/* L0-L3 sway group */}
        <div ref={rigRef} className="absolute inset-0 will-change-transform">
          <VideoLayer />
          <Atmosphere />
          <ParticlesCanvas />
          {!reducedMotion && <GlassShader />}
        </div>

        {/* L4 carriage frame */}
        <div ref={frameRef} className="absolute inset-0 will-change-transform">
          <CarriageFrame />
        </div>

        {/* L5 scene content (each scene renders its own SceneShell) */}
        <div ref={contentRef} className="absolute inset-0 will-change-transform">
          <div className="pointer-events-auto absolute inset-0">
            {SCENE_COMPONENTS.map((C, i) => (
              <C key={i} />
            ))}
          </div>
        </div>

        {/* L7 grain + vignette */}
        <GrainVignette />

        {/* L6 global UI */}
        <div className="pointer-events-none absolute inset-0 z-[60]">
          <div className="pointer-events-auto">
            <Nav onNavigate={fastTravel} />
            <PassportTracker onNavigate={fastTravel} />
            <SkipButton />
            <SoundToggle />
          </div>
        </div>

        {/* L8 overlays */}
        <TransitionOverlay />
        <DebugHud />
      </div>

      {/* loader */}
      {!booted && <Loader onBoard={board} />}
    </div>
  );
}
