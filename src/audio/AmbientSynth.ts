/**
 * Procedural ambient soundscapes via WebAudio — no audio files needed.
 * Each scene gets a small node graph (filtered noise beds + tones + LFO
 * movement + one-shot events like the station horn). Crossfades between
 * scenes over ~1.5s. Created lazily on the Board-the-Train gesture.
 */

export type AmbKey =
  | 'station'
  | 'home'
  | 'about'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'memories'
  | 'contact';

interface Layer {
  /** per-layer gain node (inside the scene bus) */
  gain: GainNode;
  stop: () => void;
}

interface SceneBus {
  /** scene-level gain — ramp this for crossfades */
  gain: GainNode;
  stop: () => void;
}

/* ------------------------------ primitives ------------------------------ */

const noiseCache = new Map<string, AudioBuffer>();

function makeNoiseBuffer(ctx: AudioContext, seconds = 4, color: 'white' | 'pink' | 'brown' = 'white') {
  const key = `${color}:${seconds}:${ctx.sampleRate}`;
  const cached = noiseCache.get(key);
  if (cached) return cached;
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (color === 'white') {
      d[i] = w;
    } else if (color === 'pink') {
      // Paul Kellet pink-noise approximation
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856;
      b4 = 0.55 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.016898;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
      b6 = w * 0.115926;
    } else {
      // brown noise: integrated white, soft and dark
      b0 = (b0 + 0.02 * w) / 1.02;
      d[i] = b0 * 3.5;
    }
  }
  noiseCache.set(key, buf);
  return buf;
}

function noiseSource(ctx: AudioContext, color: 'white' | 'pink' | 'brown', seconds = 4) {
  const src = ctx.createBufferSource();
  src.buffer = makeNoiseBuffer(ctx, seconds, color);
  src.loop = true;
  return src;
}

interface BedOpts {
  kind?: 'noise' | 'tone';
  noise?: 'white' | 'pink' | 'brown';
  freq?: number;
  type?: OscillatorType;
  filter?: BiquadFilterType;
  f?: number;
  q?: number;
  gain: number;
  /** slow LFO on the layer gain */
  lfoRate?: number;
  lfoDepth?: number;
  /** slow LFO on the filter frequency */
  lfoFreqRate?: number;
  lfoFreqDepth?: number;
}

function bed(ctx: AudioContext, dest: AudioNode, o: BedOpts): Layer {
  const gain = ctx.createGain();
  gain.gain.value = o.gain;
  const sources: AudioScheduledSourceNode[] = [];

  let head: AudioNode;
  if (o.kind === 'tone') {
    const osc = ctx.createOscillator();
    osc.type = o.type ?? 'sine';
    osc.frequency.value = o.freq ?? 220;
    osc.start();
    sources.push(osc);
    head = osc;
  } else {
    const src = noiseSource(ctx, o.noise ?? 'pink');
    src.start();
    sources.push(src);
    head = src;
  }

  let tail: AudioNode = head;
  let flt: BiquadFilterNode | null = null;
  if (o.filter) {
    flt = ctx.createBiquadFilter();
    flt.type = o.filter;
    flt.frequency.value = o.f ?? 800;
    flt.Q.value = o.q ?? 0.8;
    head.connect(flt);
    tail = flt;
  }
  tail.connect(gain);
  gain.connect(dest);

  if (o.lfoRate && o.lfoDepth) {
    const lfo = ctx.createOscillator();
    lfo.frequency.value = o.lfoRate;
    const lg = ctx.createGain();
    lg.gain.value = o.gain * o.lfoDepth;
    lfo.connect(lg);
    lg.connect(gain.gain);
    lfo.start();
    sources.push(lfo);
  }
  if (o.lfoFreqRate && o.lfoFreqDepth && flt) {
    const lfo = ctx.createOscillator();
    lfo.frequency.value = o.lfoFreqRate;
    const lg = ctx.createGain();
    lg.gain.value = o.lfoFreqDepth;
    lfo.connect(lg);
    lg.connect(flt.frequency);
    lfo.start();
    sources.push(lfo);
  }

  return {
    gain,
    stop: () => {
      sources.forEach((s) => {
        try {
          s.stop();
        } catch {
          /* already stopped */
        }
        try {
          s.disconnect();
        } catch {
          /* noop */
        }
      });
      gain.disconnect();
    },
  };
}

/* ------------------------------ scene graphs ---------------------------- */

function simple(_ctx: AudioContext, bus: GainNode, layers: Layer[]): SceneBus {
  return {
    gain: bus,
    stop: () => layers.forEach((l) => l.stop()),
  };
}

function buildStation(ctx: AudioContext, bus: GainNode): SceneBus {
  const layers: Layer[] = [];
  const timers: ReturnType<typeof setInterval>[] = [];

  // low rail rumble
  layers.push(bed(ctx, bus, { noise: 'brown', filter: 'lowpass', f: 130, gain: 0.5 }));
  // rhythmic rail clatter — bandpassed noise with a ~2.1Hz LFO gate
  layers.push(
    bed(ctx, bus, {
      noise: 'white',
      filter: 'bandpass',
      f: 950,
      q: 1.6,
      gain: 0.16,
      lfoRate: 2.1,
      lfoDepth: 0.55,
    }),
  );
  // soft platform breeze
  layers.push(
    bed(ctx, bus, {
      noise: 'pink',
      filter: 'bandpass',
      f: 380,
      q: 1.1,
      gain: 0.08,
      lfoRate: 0.09,
      lfoDepth: 0.5,
    }),
  );

  // distant train horn every ~9s: two-tone swell
  const horn = () => {
    const t = ctx.currentTime + 0.05;
    for (const f of [494, 622]) {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = f;
      const flt = ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.value = 1400;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.045, t + 0.5);
      g.gain.setValueAtTime(0.045, t + 1.9);
      g.gain.linearRampToValueAtTime(0, t + 2.6);
      osc.connect(flt).connect(g).connect(bus);
      osc.start(t);
      osc.stop(t + 2.7);
    }
  };
  horn();
  timers.push(setInterval(horn, 9000));

  return {
    gain: bus,
    stop: () => {
      timers.forEach(clearInterval);
      layers.forEach((l) => l.stop());
    },
  };
}

const BUILDERS: Record<AmbKey, (ctx: AudioContext, bus: GainNode) => SceneBus> = {
  station: buildStation,

  home: (ctx, bus) =>
    simple(ctx, bus, [
      bed(ctx, bus, { noise: 'pink', filter: 'bandpass', f: 320, q: 1.2, gain: 0.16, lfoRate: 0.1, lfoDepth: 0.6 }),
      bed(ctx, bus, { kind: 'tone', freq: 75, gain: 0.015 }),
    ]),

  about: (ctx, bus) =>
    // snowfall: howling wind sweep + high hush + low rumble
    simple(ctx, bus, [
      bed(ctx, bus, {
        noise: 'pink',
        filter: 'bandpass',
        f: 480,
        q: 1.4,
        gain: 0.2,
        lfoRate: 0.11,
        lfoDepth: 0.7,
        lfoFreqRate: 0.07,
        lfoFreqDepth: 220,
      }),
      bed(ctx, bus, { noise: 'white', filter: 'highpass', f: 5200, gain: 0.02 }),
      bed(ctx, bus, { noise: 'brown', filter: 'lowpass', f: 180, gain: 0.08 }),
    ]),

  skills: (ctx, bus) =>
    // sunlit meadow: slow surf + bright air
    simple(ctx, bus, [
      bed(ctx, bus, { noise: 'pink', filter: 'bandpass', f: 650, q: 0.9, gain: 0.2, lfoRate: 0.1, lfoDepth: 0.65 }),
      bed(ctx, bus, { noise: 'white', filter: 'highpass', f: 5200, gain: 0.015 }),
    ]),

  experience: (ctx, bus) =>
    // forest canopy: soft wind + faint chime shimmer
    simple(ctx, bus, [
      bed(ctx, bus, { noise: 'pink', filter: 'bandpass', f: 360, q: 1.1, gain: 0.15, lfoRate: 0.1, lfoDepth: 0.5 }),
      bed(ctx, bus, { kind: 'tone', freq: 1244, gain: 0.004, lfoRate: 0.4, lfoDepth: 0.5 }),
      bed(ctx, bus, { kind: 'tone', freq: 1864, gain: 0.003, lfoRate: 0.33, lfoDepth: 0.5 }),
    ]),

  projects: (ctx, bus) =>
    // desert dunes: warm dusty low wind
    simple(ctx, bus, [
      bed(ctx, bus, { noise: 'brown', filter: 'bandpass', f: 260, q: 1.0, gain: 0.18, lfoRate: 0.1, lfoDepth: 0.55 }),
    ]),

  memories: (ctx, bus) =>
    // coastal twilight rain: rain hiss + city hum + low rumble
    simple(ctx, bus, [
      bed(ctx, bus, { noise: 'white', filter: 'highpass', f: 1400, gain: 0.1 }),
      bed(ctx, bus, { kind: 'tone', freq: 55, gain: 0.008 }),
      bed(ctx, bus, { kind: 'tone', freq: 110, gain: 0.006 }),
      bed(ctx, bus, { noise: 'brown', filter: 'lowpass', f: 160, gain: 0.08 }),
    ]),

  contact: (ctx, bus) =>
    // final station night: drizzle + lamp hum + soft wind
    simple(ctx, bus, [
      bed(ctx, bus, { noise: 'white', filter: 'highpass', f: 2500, gain: 0.045 }),
      bed(ctx, bus, { kind: 'tone', freq: 70, gain: 0.01 }),
      bed(ctx, bus, { kind: 'tone', freq: 140, gain: 0.005 }),
      bed(ctx, bus, { noise: 'pink', filter: 'bandpass', f: 400, q: 1.2, gain: 0.06, lfoRate: 0.1, lfoDepth: 0.5 }),
    ]),
};

/* ------------------------------ lofi score ------------------------------ */

const midi = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

// I–vi–ii–V flavored loop in C, voiced warm and low
const CHORDS: number[][] = [
  [65, 69, 72, 76, 79], // Fmaj9
  [64, 67, 71, 74], // Em7
  [62, 65, 69, 72, 76], // Dm9
  [60, 64, 67, 71, 74], // Cmaj9
];
const BASS_ROOTS = [41, 40, 38, 36]; // F2 E2 D2 C2
const BPM = 74;
const STEPS_PER_BAR = 16;
const BARS = 4;

function kick(ctx: AudioContext, dest: AudioNode, t: number) {
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(130, t);
  osc.frequency.exponentialRampToValueAtTime(42, t + 0.1);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.5, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
  osc.connect(g).connect(dest);
  osc.start(t);
  osc.stop(t + 0.32);
}

function snare(ctx: AudioContext, dest: AudioNode, t: number) {
  const noise = ctx.createBufferSource();
  noise.buffer = makeNoiseBuffer(ctx, 0.3, 'white');
  const flt = ctx.createBiquadFilter();
  flt.type = 'bandpass';
  flt.frequency.value = 1900;
  flt.Q.value = 0.9;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.22, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
  noise.connect(flt).connect(g).connect(dest);
  noise.start(t);
  noise.stop(t + 0.2);
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.value = 195;
  const og = ctx.createGain();
  og.gain.setValueAtTime(0.1, t);
  og.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
  osc.connect(og).connect(dest);
  osc.start(t);
  osc.stop(t + 0.1);
}

function hat(ctx: AudioContext, dest: AudioNode, t: number, open = false) {
  const noise = ctx.createBufferSource();
  noise.buffer = makeNoiseBuffer(ctx, 0.2, 'white');
  const flt = ctx.createBiquadFilter();
  flt.type = 'highpass';
  flt.frequency.value = 7800;
  const g = ctx.createGain();
  const dur = open ? 0.16 : 0.045;
  g.gain.setValueAtTime(open ? 0.06 : 0.07, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  noise.connect(flt).connect(g).connect(dest);
  noise.start(t);
  noise.stop(t + dur + 0.02);
}

function bassNote(ctx: AudioContext, dest: AudioNode, t: number, midiNote: number) {
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.value = midi(midiNote);
  const sub = ctx.createOscillator();
  sub.type = 'sine';
  sub.frequency.value = midi(midiNote - 12);
  const flt = ctx.createBiquadFilter();
  flt.type = 'lowpass';
  flt.frequency.value = 320;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.24, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
  osc.connect(flt);
  sub.connect(flt);
  flt.connect(g).connect(dest);
  osc.start(t);
  sub.start(t);
  osc.stop(t + 0.6);
  sub.stop(t + 0.6);
}

function padChord(ctx: AudioContext, dest: AudioNode, t: number, notes: number[], dur: number) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.05, t + 0.5);
  g.gain.setValueAtTime(0.05, t + dur - 0.6);
  g.gain.linearRampToValueAtTime(0, t + dur);
  const flt = ctx.createBiquadFilter();
  flt.type = 'lowpass';
  flt.frequency.value = 900;
  g.connect(flt).connect(dest);
  for (const n of notes) {
    for (const det of [-6, 5]) {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = midi(n);
      osc.detune.value = det;
      osc.connect(g);
      osc.start(t);
      osc.stop(t + dur + 0.1);
    }
  }
}

function crackle(ctx: AudioContext, dest: AudioNode, t: number) {
  if (Math.random() > 0.3) return;
  const noise = ctx.createBufferSource();
  noise.buffer = makeNoiseBuffer(ctx, 0.02, 'white');
  const flt = ctx.createBiquadFilter();
  flt.type = 'highpass';
  flt.frequency.value = 3500;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.018 + Math.random() * 0.02, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.015);
  noise.connect(flt).connect(g).connect(dest);
  noise.start(t);
  noise.stop(t + 0.03);
}

/* -------------------------------- manager -------------------------------- */

class AmbientSynth {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private current: SceneBus | null = null;
  private currentKey: AmbKey | null = null;
  private enabled = true;
  private musicTimer: number | null = null;
  private musicNext = 0;
  private musicStep = 0;

  /** Create/resume the context — call from a user gesture (Board click). */
  ensure() {
    if (!this.ctx) {
      const AC =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.enabled ? 0.9 : 0;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    this.startMusic();
  }

  /** Bass-boosted lofi score — a lookahead step sequencer, always running. */
  private startMusic() {
    if (this.musicTimer !== null || !this.ctx || !this.master) return;
    const ctx = this.ctx;
    const bus = ctx.createGain();
    bus.gain.value = 0.6;
    bus.connect(this.master);
    const stepDur = 60 / BPM / 4;
    const totalSteps = STEPS_PER_BAR * BARS;
    this.musicNext = ctx.currentTime + 0.1;

    this.musicTimer = window.setInterval(() => {
      while (this.musicNext < ctx.currentTime + 0.2) {
        const step = this.musicStep;
        const bar = Math.floor(step / STEPS_PER_BAR) % BARS;
        const s = step % STEPS_PER_BAR;
        // swing the offbeat 8ths
        const swing = s % 4 === 2 ? stepDur * 0.16 : 0;
        const t = this.musicNext + swing;

        if (s === 0) {
          padChord(ctx, bus, t, CHORDS[bar], STEPS_PER_BAR * stepDur + 0.4);
          bassNote(ctx, bus, t, BASS_ROOTS[bar]);
        } else if (s === 8) {
          bassNote(ctx, bus, t, BASS_ROOTS[bar] + 7); // fifth up
        }
        if (s === 0 || s === 7 || s === 10) kick(ctx, bus, t);
        if (s === 4 || s === 12) snare(ctx, bus, t);
        hat(ctx, bus, t, s === 14 && bar % 2 === 1);
        crackle(ctx, bus, t);

        this.musicNext += stepDur;
        this.musicStep = (this.musicStep + 1) % totalSteps;
      }
    }, 40);
  }

  play(key: AmbKey) {
    if (key === this.currentKey) return;
    this.ensure();
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;
    this.currentKey = key;

    const bus = ctx.createGain();
    bus.gain.value = 0;
    bus.connect(master);
    const built = BUILDERS[key](ctx, bus);

    const prev = this.current;
    const t = ctx.currentTime;
    bus.gain.setTargetAtTime(1, t, 0.5); // ~1.5s fade in
    if (prev) {
      prev.gain.gain.setTargetAtTime(0, t, 0.4);
      setTimeout(() => {
        prev.stop();
        try {
          prev.gain.disconnect();
        } catch {
          /* noop */
        }
      }, 2400);
    }
    this.current = built;
  }

  setEnabled(on: boolean) {
    this.enabled = on;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(on ? 0.9 : 0, this.ctx.currentTime, 0.1);
    }
  }
}

export const ambient = new AmbientSynth();
