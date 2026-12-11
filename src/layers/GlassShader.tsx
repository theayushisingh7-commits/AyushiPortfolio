import { useEffect, useRef } from 'react';
import { Renderer, Program, Mesh, Triangle } from 'ogl';
import { useJourneyStore } from '@/state/useJourneyStore';
import { SCENES } from '@/config/scenes.config';

const VERT = `
attribute vec2 position;
void main(){ gl_Position = vec4(position, 0.0, 1.0); }`;

// Overlay-only rain-on-glass: droplets with highlight ring + dark rim,
// slow gravity streaks, edge frost, drifting fog. No video sampling (v1).
const FRAG = `
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform float uDroplets;
uniform float uFrost;
uniform float uFog;
uniform float uWind;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }

vec4 drops(vec2 uv, float scale, float t, float density){
  vec2 g = uv * scale;
  vec2 id = floor(g);
  vec2 f = fract(g) - 0.5;
  float h = hash(id);
  if (h > density) return vec4(0.0);
  vec2 center = vec2(hash(id+7.0), hash(id+13.0)) - 0.5;
  float r = 0.12 + 0.22 * hash(id+3.0);
  float d = length(f - center * 0.7);
  float drop = smoothstep(r, r*0.55, d);
  float ring = smoothstep(r*1.25, r*0.9, d) * (1.0 - smoothstep(r*0.95, r*0.6, d));
  float slide = smoothstep(0.75, 1.0, fract(t*0.03 + h*7.0)) * uWind;
  center.y += slide * 0.4;
  float a = drop * 0.35 + ring * 0.5;
  vec3 col = mix(vec3(0.9,0.95,1.0), vec3(0.55,0.6,0.65), drop);
  return vec4(col, a * step(d, r*1.3));
}

void main(){
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec2 p = uv - 0.5;
  p.x *= uResolution.x / uResolution.y;
  float t = uTime;
  vec4 col = vec4(0.0);

  if (uDroplets > 0.001) {
    vec4 d1 = drops(uv, 14.0, t, 0.5 * uDroplets);
    vec4 d2 = drops(uv, 34.0, t*1.3, 0.35 * uDroplets);
    col = max(col, d1);
    col = max(col, d2);
  }

  if (uDroplets > 0.001) {
    float sx = uv.x * 40.0;
    float colId = floor(sx);
    float h = hash(vec2(colId, 3.7));
    float head = fract(t * (0.05 + h*0.05) + h*11.0);
    float y = 1.0 - head;
    float w = 0.004 + 0.006 * h;
    float streak = smoothstep(w, 0.0, abs(uv.x - (colId+0.5)/40.0))
                 * smoothstep(0.5, 0.0, abs(uv.y - y)) * step(0.7, h) * uDroplets * 0.25;
    col.a += streak;
    col.rgb += vec3(0.8,0.85,0.9) * streak;
  }

  if (uFrost > 0.001) {
    float edge = smoothstep(0.32, 0.5, length(p * vec2(1.4,1.0)));
    float n = hash(floor(uv*90.0) + floor(t*2.0)*0.13);
    float frost = edge * uFrost * (0.5 + 0.5*n);
    col.rgb += vec3(0.85,0.9,0.95) * frost * 0.5;
    col.a += frost * 0.35;
  }

  if (uFog > 0.001) {
    vec2 q = uv * 3.0 + vec2(t*0.02*uWind, t*0.013);
    float fog = sin(q.x*1.7 + sin(q.y*2.3)) * sin(q.y*1.9 + sin(q.x*1.1));
    fog = smoothstep(0.1, 0.9, fog*0.5+0.5);
    col.rgb += vec3(0.9) * fog * uFog * 0.08;
    col.a += fog * uFog * 0.05;
  }

  gl_FragColor = vec4(col.rgb, clamp(col.a, 0.0, 0.85));
}`;

export function GlassShader() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: Renderer;
    try {
      renderer = new Renderer({ canvas, dpr: 1, alpha: true });
    } catch {
      canvas.style.display = 'none';
      return;
    }
    const gl = renderer.gl;
    if (!gl) {
      canvas.style.display = 'none';
      return;
    }
    // overlay shader: clear to fully transparent so it never blacks out the scene
    gl.clearColor(0, 0, 0, 0);

    const program = new Program(gl, {
      vertex: VERT,
      fragment: FRAG,
      uniforms: {
        uResolution: { value: [1, 1] },
        uTime: { value: 0 },
        uDroplets: { value: 0 },
        uFrost: { value: 0 },
        uFog: { value: 0 },
        uWind: { value: 0.5 },
      },
    });

    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

    const resize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight);
      program.uniforms.uResolution.value = [window.innerWidth, window.innerHeight];
    };
    resize();
    window.addEventListener('resize', resize);

    let raf = 0;
    let frame = 0;
    const t0 = performance.now();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      frame++;
      if (frame % 2 !== 0) return; // ~30fps is enough for glass
      const st = useJourneyStore.getState();
      const seg = st.segment;
      if (!seg || document.hidden) return;
      const idx = Math.min(seg.index, SCENES.length - 1);
      const glass = SCENES[idx].glass;
      // inside a tunnel, glass fades to 0 at peak darkness (50%)
      let scale = 1;
      if (seg.type === 'transition') {
        const tp = seg.progress;
        scale = tp < 0.35 || tp > 0.65 ? 1 : Math.abs(tp - 0.5) * 2; // 0 at 50%
      }
      const u = program.uniforms;
      u.uTime.value = (performance.now() - t0) / 1000;
      u.uDroplets.value = glass.droplets * scale;
      u.uFrost.value = glass.frost * scale;
      u.uFog.value = glass.fog * scale;
      u.uWind.value = 0.4 + Math.min(1, Math.abs(st.scrollVelocity) * 30);
      try {
        renderer.render({ scene: mesh });
      } catch {
        canvas.style.display = 'none';
        cancelAnimationFrame(raf);
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      // NOTE: do not loseContext() here — StrictMode remounts reuse the canvas
      // and a lost context can never be recovered.
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    />
  );
}
