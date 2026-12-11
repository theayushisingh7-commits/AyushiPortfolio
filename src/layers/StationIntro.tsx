import { useEffect, useRef } from 'react';
import { useJourneyStore } from '@/state/useJourneyStore';
import { INTRO, SCENES } from '@/config/scenes.config';
import { attachPingPong } from './pingpong';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};

/**
 * The station-platform intro (scroll segment before scene 0) plus the
 * one-time "all aboard" flourish right after the loader's Board click.
 * Everything is driven imperatively from the journey store — no React
 * re-renders at scroll frequency.
 */
export function StationIntro() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const posterRef = useRef<HTMLImageElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const rowsRef = useRef<HTMLElement[]>([]);
  const flourishRef = useRef<HTMLDivElement>(null);
  const flourishDone = useRef(false);
  const wasVisible = useRef(false);

  useEffect(() => {
    const rows = boardRef.current?.querySelectorAll<HTMLElement>('[data-row]');
    if (rows) rowsRef.current = Array.from(rows);
  }, []);

  // keep retrying play() on readiness events — the first attempt can race
  // the loader or an autoplay-policy check
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const tryPlay = () => v.play().catch(() => undefined);
    const events = ['canplay', 'loadeddata', 'playing', 'click', 'touchstart'];
    events.forEach((ev) => v.addEventListener(ev, tryPlay));
    const retry = setTimeout(tryPlay, 1200);
    const retry2 = setTimeout(tryPlay, 3500);
    return () => {
      events.forEach((ev) => v.removeEventListener(ev, tryPlay));
      clearTimeout(retry);
      clearTimeout(retry2);
    };
  }, []);

  // ping-pong loop: play forward, then rewind — no hard restart
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const pp = attachPingPong(v, () => 1);
    return () => pp.dispose();
  }, []);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const st = useJourneyStore.getState();
      const seg = st.segment;
      const wrap = wrapRef.current;
      if (!wrap) return;

      // one-time boarding flourish when the loader's Board button fires
      if (st.booted && !flourishDone.current) {
        flourishDone.current = true;
        flourishRef.current?.classList.add('is-playing');
      }

      let opacity = 0;
      let introP = 0;
      let transP = -1; // >=0 while the intro->home transition runs

      if (seg?.type === 'intro') {
        introP = seg.progress;
        opacity = smooth(introP / 0.06);
      } else if (seg?.type === 'transition' && seg.index === -1) {
        transP = seg.progress;
        opacity = 1 - smooth(transP / 0.5);
      }

      wrap.style.opacity = opacity.toFixed(3);
      wrap.style.visibility = opacity > 0.01 ? 'visible' : 'hidden';

      // pause the station video whenever the layer is hidden — saves decode
      const video = videoRef.current;
      if (video) {
        if (opacity > 0.01 && !wasVisible.current) {
          video.play().catch(() => undefined);
        } else if (opacity <= 0.01 && wasVisible.current) {
          video.pause();
        }
        wasVisible.current = opacity > 0.01;
      }
      if (opacity <= 0.01) return;

      // slow push-in on the platform footage
      const push = introP > 0 ? lerp(1, 1.06, smooth(introP / 0.9)) : 1;
      const vid = videoRef.current;
      if (vid) vid.style.transform = `scale(${push.toFixed(4)})`;

      // departure board rows flip in one by one through the intro
      const n = rowsRef.current.length;
      rowsRef.current.forEach((row, i) => {
        const start = 0.1 + (i / Math.max(1, n)) * 0.5;
        const k = smooth((introP - start) / 0.06);
        row.style.opacity = k.toFixed(3);
        row.style.transform = `translateY(${((1 - k) * 14).toFixed(1)}px)`;
      });

      // board itself settles, then dims as the window transition begins
      const boardK = smooth((introP - 0.04) / 0.1);
      const dim = transP >= 0 ? 1 - smooth(transP / 0.4) : 1;
      const board = boardRef.current;
      if (board) {
        board.style.opacity = (boardK * dim).toFixed(3);
        board.style.transform = `translateY(${((1 - boardK) * 30).toFixed(1)}px)`;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      ref={wrapRef}
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
      style={{ opacity: 0, visibility: 'hidden' }}
    >
      {/* station footage — falls back to the poster if the clip is missing */}
      <img
        ref={posterRef}
        src={INTRO.video.poster}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        style={{ opacity: 0.9 }}
      />
      <video
        ref={videoRef}
        className="video-crop-bottom absolute inset-0 h-full w-full object-cover will-change-transform"
        style={{ opacity: 0 }}
        muted
        playsInline
        autoPlay
        preload="auto"
        onPlaying={(e) => {
          (e.target as HTMLVideoElement).style.opacity = '1';
        }}
        onError={() => {
          const v = videoRef.current;
          if (v) v.style.display = 'none';
        }}
      >
        {/* mp4 first — the webm slot may 404 to the SPA fallback */}
        <source src={INTRO.video.mp4} type="video/mp4" />
        <source src={INTRO.video.webm} type="video/webm" />
      </video>

      {/* dusk grade + platform dressing */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(10,8,18,0.55) 0%, rgba(20,14,10,0.15) 40%, rgba(8,6,10,0.72) 100%)',
        }}
      />
      {/* platform edge + lamp glows */}
      <div
        className="absolute bottom-[14%] left-0 right-0 h-px"
        style={{
          background:
            'linear-gradient(90deg, transparent, rgba(255,214,150,0.55) 20%, rgba(255,214,150,0.55) 80%, transparent)',
          boxShadow: '0 0 24px rgba(255,190,110,0.4)',
        }}
      />
      {/* soft foreground falloff — fades fully into the scene, no hard edge */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[30%]"
        style={{
          background:
            'linear-gradient(180deg, rgba(16,10,6,0) 0%, rgba(20,12,7,0.45) 55%, rgba(10,6,4,0.8) 100%)',
        }}
      />
      <div
        className="absolute left-[12%] top-[30%] h-40 w-40 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(255,205,130,0.28), transparent 65%)',
          filter: 'blur(6px)',
        }}
      />
      <div
        className="absolute right-[14%] top-[26%] h-52 w-52 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(255,190,110,0.22), transparent 65%)',
          filter: 'blur(8px)',
        }}
      />

      {/* hanging station sign */}
      <div className="absolute left-1/2 top-[7%] -translate-x-1/2 text-center">
        <div
          className="station-plate inline-block px-8 py-2.5 text-sm"
          style={{ color: '#2e2016' }}
        >
          {INTRO.stationName}
        </div>
        <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.4em] text-amber-100/70">
          Platform 1 · {INTRO.route}
        </p>
      </div>

      {/* departure board */}
      <div
        ref={boardRef}
        className="absolute left-1/2 top-[54%] w-[min(600px,78vw)] -translate-x-1/2 -translate-y-1/2"
        style={{ opacity: 0 }}
      >
        <div
          className="rounded-lg border px-6 py-5 sm:px-8 sm:py-6"
          style={{
            borderColor: 'rgba(255,205,140,0.25)',
            background:
              'linear-gradient(180deg, rgba(12,10,8,0.92), rgba(20,14,8,0.94))',
            boxShadow:
              '0 30px 80px rgba(0,0,0,0.6), inset 0 0 60px rgba(255,180,90,0.05)',
            backdropFilter: 'blur(6px)',
          }}
        >
          <div className="flex items-baseline justify-between border-b border-dashed border-amber-200/25 pb-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-amber-200/90">
              {INTRO.trainName}
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-amber-100/50">
              departs on scroll
            </p>
          </div>

          <div className="mt-3 space-y-1.5">
            {SCENES.map((s, i) => (
              <div
                key={s.id}
                data-row
                className="flex items-baseline justify-between gap-4 py-1"
                style={{ opacity: 0 }}
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-[10px] text-amber-200/40">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="font-display text-lg text-amber-50 sm:text-xl">
                    {s.stationName}
                  </span>
                </div>
                <div className="text-right">
                  <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-amber-100/40">
                    {s.stationBlurb}
                  </span>
                  <span
                    className="font-mono text-[11px] uppercase tracking-[0.25em]"
                    style={{
                      color:
                        i === 0
                          ? '#ffcf87'
                          : i === SCENES.length - 1
                            ? '#9fd8b4'
                            : '#d8c9a8',
                    }}
                  >
                    {i === 0 ? 'Now boarding' : i === SCENES.length - 1 ? 'Terminus' : 'On time'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-dashed border-amber-200/25 pt-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-amber-100/50">
              {INTRO.route} · {SCENES.length} stops
            </p>
            <p className="font-hand text-lg text-amber-200/80">all aboard ↓</p>
          </div>
        </div>
      </div>

      {/* one-time boarding flourish — platform doors + ALL ABOARD stamp */}
      <div ref={flourishRef} className="flourish absolute inset-0" aria-hidden="true">
        <div className="flourish-door flourish-door-l" />
        <div className="flourish-door flourish-door-r" />
        <div className="flourish-stamp">All aboard</div>
      </div>
    </div>
  );
}
