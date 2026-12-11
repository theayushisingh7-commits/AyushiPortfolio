import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { sceneById, type SceneId } from '@/config/scenes.config';
import { attachPingPong } from './pingpong';

export interface VideoStageHandle {
  setRate: (rate: number) => void;
  setVisible: (v: boolean) => void;
  /** 0..1 opacity, for transition crossfade */
  setOpacity: (o: number) => void;
  isReady: () => boolean;
  play: () => void;
  pause: () => void;
}

interface Props {
  sceneId: SceneId;
  /** extra className for the wrapper */
  className?: string;
  /** when false the component still mounts video but stays hidden */
  eager?: boolean;
  /** reduced motion: render poster only, no video */
  reduced?: boolean;
}

/**
 * Two stacked <video> elements for seamless looping with a crossfade at the
 * loop point. Falls back to a Ken-Burns poster if video fails.
 */
export const VideoStage = forwardRef<VideoStageHandle, Props>(function VideoStage(
  { sceneId, className = '', eager = true, reduced = false },
  ref,
) {
  const cfg = sceneById(sceneId);
  const wrapRef = useRef<HTMLDivElement>(null);
  const aRef = useRef<HTMLVideoElement>(null);
  const bRef = useRef<HTMLVideoElement>(null);
  const posterRef = useRef<HTMLImageElement>(null);
  const stateRef = useRef({ active: 'a' as 'a' | 'b', rate: 1, failed: false, xfd: false });
  const pingPongRef = useRef<ReturnType<typeof attachPingPong> | null>(null);
  const pingPong = cfg.video.pingPong === true;

  // reduced motion: poster only. Hooks below still run (refs will be null).
  const posterOnly = reduced;

  useEffect(() => {
    const a = aRef.current;
    const b = bRef.current;
    if (!a) return;
    a.playbackRate = stateRef.current.rate;
    if (b) b.playbackRate = stateRef.current.rate;

    const tryPlay = () => {
      // play() is safe to call at any readyState — it starts once data arrives
      a.play().catch(() => {
        stateRef.current.failed = true;
        if (posterRef.current) posterRef.current.style.opacity = '1';
      });
      b?.play().catch(() => undefined);
    };
    tryPlay();
    // retry on later readiness/interaction events in case the first attempt
    // raced the loader or an autoplay policy check
    const events = ['canplay', 'loadeddata', 'playing', 'click', 'touchstart'];
    events.forEach((ev) => a.addEventListener(ev, tryPlay));
    const retry = setTimeout(tryPlay, 1500);
    const retry2 = setTimeout(tryPlay, 4000);

    a.addEventListener('error', () => {
      stateRef.current.failed = true;
      if (posterRef.current) posterRef.current.style.opacity = '1';
    });
    b?.addEventListener('error', () => {
      stateRef.current.failed = true;
    });

    // ping-pong: forward then rewind (native reverse, else manual stepping)
    if (pingPong) {
      pingPongRef.current = attachPingPong(a, () => stateRef.current.rate);
    }

    return () => {
      pingPongRef.current?.dispose();
      pingPongRef.current = null;
      a.pause();
      b?.pause();
      clearTimeout(retry);
      clearTimeout(retry2);
      events.forEach((ev) => a.removeEventListener(ev, tryPlay));
    };
  }, [pingPong]);

  // loop crossfade scheduler
  useEffect(() => {
    const cfgXf = cfg.video.loopCrossfadeSec;
    if (cfgXf <= 0) return; // loop-ready clips use native loop
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const a = aRef.current;
      const b = bRef.current;
      if (!a || !b || stateRef.current.failed) return;
      const active = stateRef.current.active === 'a' ? a : b;
      const other = stateRef.current.active === 'a' ? b : a;
      const dur = active.duration;
      if (!Number.isFinite(dur) || dur <= cfgXf) return;
      const remaining = dur - active.currentTime;
      if (remaining <= cfgXf && other.paused && !stateRef.current.xfd) {
        stateRef.current.xfd = true;
        other.currentTime = 0;
        other.playbackRate = stateRef.current.rate;
        other.play().catch(() => undefined);
        other.style.opacity = '0';
        // fade other in, active out, then swap roles
        const t0 = performance.now();
        const fade = () => {
          const k = Math.min(1, (performance.now() - t0) / (cfgXf * 1000));
          other.style.opacity = String(k);
          active.style.opacity = String(1 - k);
          if (k < 1) requestAnimationFrame(fade);
          else {
            active.pause();
            active.style.opacity = '1';
            other.style.opacity = '1';
            stateRef.current.active = stateRef.current.active === 'a' ? 'b' : 'a';
            stateRef.current.xfd = false;
          }
        };
        fade();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [cfg.video.loopCrossfadeSec]);

  useImperativeHandle(ref, () => ({
    setRate(rate: number) {
      stateRef.current.rate = rate;
      const dir = pingPongRef.current?.dir() ?? 1;
      for (const v of [aRef.current, bRef.current]) {
        if (v) {
          // ping-pong videos keep their direction; magnitude follows scroll
          v.playbackRate = pingPong ? rate * dir : rate;
        }
      }
    },
    setVisible(v: boolean) {
      if (wrapRef.current) wrapRef.current.style.visibility = v ? 'visible' : 'hidden';
    },
    setOpacity(o: number) {
      if (wrapRef.current) wrapRef.current.style.opacity = String(o);
    },
    isReady() {
      const v = aRef.current;
      return !!v && v.readyState >= 3 && !stateRef.current.failed;
    },
    play() {
      aRef.current?.play().catch(() => undefined);
      bRef.current?.play().catch(() => undefined);
    },
    pause() {
      aRef.current?.pause();
      bRef.current?.pause();
    },
  }));

  const loopAttr = pingPong ? false : cfg.video.loopCrossfadeSec <= 0 ? true : undefined;

  return (
    <div ref={wrapRef} className={`absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      <img
        ref={posterRef}
        src={cfg.video.poster}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        style={{
          opacity: posterOnly ? 1 : 0,
          transition: 'opacity 400ms',
          ...(posterOnly ? { animation: 'kenburns 30s ease-in-out infinite alternate' } : {}),
        }}
      />
      {!posterOnly && (
        <>
          <video
            ref={aRef}
            className="video-crop-bottom absolute inset-0 h-full w-full object-cover"
            style={{ opacity: 1 }}
            muted
            playsInline
            preload="auto"
            loop={loopAttr}
            {...(eager ? {} : { preload: 'none' as const })}
          >
            <source src={cfg.video.webm} type="video/webm" />
            <source src={cfg.video.mp4} type="video/mp4" />
          </video>
          {cfg.video.loopCrossfadeSec > 0 && (
            <video
              ref={bRef}
              className="video-crop-bottom absolute inset-0 h-full w-full object-cover"
              style={{ opacity: 0 }}
              muted
              playsInline
              preload="auto"
            >
              <source src={cfg.video.webm} type="video/webm" />
              <source src={cfg.video.mp4} type="video/mp4" />
            </video>
          )}
        </>
      )}
    </div>
  );
});
