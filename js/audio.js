// Waterillion — synthesized retro sound effects. WebAudio only, no files, no deps.
//
//   const audio = createAudio();
//   audio.unlock();          // from a user gesture; safe to repeat
//   audio.setEnabled(bool);  audio.enabled
//   audio.play(name);        // fire-and-forget; unknown names ignored
//
// Also exported for tests: renderOffline(name, seconds) → Promise<AudioBuffer|null>

const MASTER_GAIN = 0.18;
const SILENT = 0.0001;

const AC = () => (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) || null;
const OAC = () => (typeof window !== 'undefined' && (window.OfflineAudioContext || window.webkitOfflineAudioContext)) || null;

// ---------------------------------------------------------------- helpers
const noiseCache = new WeakMap();
const pulseCache = new WeakMap();

function noiseBuffer(ctx) {
  let b = noiseCache.get(ctx);
  if (!b) {
    const len = Math.floor(ctx.sampleRate * 1.0);
    b = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = b.getChannelData(0);
    let seed = 1234567;
    for (let i = 0; i < len; i++) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; d[i] = seed / 0x3fffffff - 1; }
    noiseCache.set(ctx, b);
  }
  return b;
}

// Pulse wave with a given duty cycle (0.125 / 0.25 classic NES-ish), cached per context.
function pulseWave(ctx, duty) {
  let m = pulseCache.get(ctx);
  if (!m) { m = new Map(); pulseCache.set(ctx, m); }
  let w = m.get(duty);
  if (!w) {
    const n = 32, re = new Float32Array(n), im = new Float32Array(n);
    for (let k = 1; k < n; k++) im[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty);
    w = ctx.createPeriodicWave(re, im);
    m.set(duty, w);
  }
  return w;
}

// Attack/decay envelope on an AudioParam. Always starts and ends near zero → no clicks.
function env(p, t, peak, a, d, hold = 0) {
  p.setValueAtTime(SILENT, t);
  p.linearRampToValueAtTime(peak, t + a);
  if (hold > 0) p.setValueAtTime(peak, t + a + hold);
  p.exponentialRampToValueAtTime(SILENT, t + a + hold + d);
  p.linearRampToValueAtTime(0, t + a + hold + d + 0.01);
}

function setOsc(ctx, o, type) {
  if (type === 'pulse25') o.setPeriodicWave(pulseWave(ctx, 0.25));
  else if (type === 'pulse12') o.setPeriodicWave(pulseWave(ctx, 0.125));
  else o.type = type;
}

// tone: one oscillator note. f2 → pitch glide to f2 over the note.
function tone(c, { t = 0, f = 440, f2 = 0, type = 'square', dur = 0.12, vol = 0.5, a = 0.005, hold = 0, detune = 0 }) {
  const { ctx, out } = c; const t0 = c.t0 + t;
  const o = ctx.createOscillator(); const g = ctx.createGain();
  setOsc(ctx, o, type);
  o.frequency.setValueAtTime(f, t0);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + a + hold + dur);
  if (detune) o.detune.value = detune;
  env(g.gain, t0, vol, a, dur, hold);
  o.connect(g).connect(out);
  o.start(t0); o.stop(t0 + a + hold + dur + 0.05);
}

// sweep: tone with explicit frequency points [[time, freq], ...] (relative to note start).
function sweep(c, { t = 0, pts, type = 'square', dur = 0.2, vol = 0.4, a = 0.01, hold = 0 }) {
  const { ctx, out } = c; const t0 = c.t0 + t;
  const o = ctx.createOscillator(); const g = ctx.createGain();
  setOsc(ctx, o, type);
  o.frequency.setValueAtTime(pts[0][1], t0);
  for (let i = 1; i < pts.length; i++) o.frequency.exponentialRampToValueAtTime(pts[i][1], t0 + pts[i][0]);
  env(g.gain, t0, vol, a, dur, hold);
  o.connect(g).connect(out);
  o.start(t0); o.stop(t0 + a + hold + dur + 0.05);
}

// noise: filtered noise burst. f2 → filter sweep.
function noise(c, { t = 0, dur = 0.1, vol = 0.4, a = 0.003, hold = 0, filter = 'bandpass', f = 2000, f2 = 0, q = 1 }) {
  const { ctx, out } = c; const t0 = c.t0 + t;
  const s = ctx.createBufferSource(); s.buffer = noiseBuffer(ctx); s.loop = true;
  const fl = ctx.createBiquadFilter(); fl.type = filter; fl.Q.value = q;
  fl.frequency.setValueAtTime(f, t0);
  if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + a + hold + dur);
  const g = ctx.createGain();
  env(g.gain, t0, vol, a, dur, hold);
  s.connect(fl).connect(g).connect(out);
  s.start(t0, Math.random() * 0.5); s.stop(t0 + a + hold + dur + 0.05);
}

// bell: sine partials with a quick metallic decay.
function bell(c, { t = 0, f = 880, dur = 0.6, vol = 0.35 }) {
  tone(c, { t, f, type: 'triangle', dur, vol, a: 0.003 });
  tone(c, { t, f: f * 2, type: 'sine', dur: dur * 0.5, vol: vol * 0.35, a: 0.002 });
  tone(c, { t, f: f * 3.01, type: 'sine', dur: dur * 0.25, vol: vol * 0.15, a: 0.002 });
}

// Canada goose: nasal "hrr-ONK". Sawtooth+pulse → waveshaper → two formant bandpasses.
function goose(c, t = 0, vol = 0.7) {
  const { ctx, out } = c; const t0 = c.t0 + t;
  const mix = ctx.createGain(); mix.gain.value = 1;
  const shaper = ctx.createWaveShaper();
  const curve = new Float32Array(256);
  for (let i = 0; i < 256; i++) { const x = i / 127.5 - 1; curve[i] = Math.tanh(x * 2.5); }
  shaper.curve = curve;
  const f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 1100; f1.Q.value = 5;
  const f2 = ctx.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 2600; f2.Q.value = 6;
  const f2g = ctx.createGain(); f2g.gain.value = 0.6;
  const body = ctx.createBiquadFilter(); body.type = 'lowpass'; body.frequency.value = 3800;
  const g = ctx.createGain(); g.gain.value = 0;
  mix.connect(shaper);
  shaper.connect(f1).connect(body);
  shaper.connect(f2).connect(f2g).connect(body);
  body.connect(g).connect(out);

  const end = t0 + 0.62;
  const oscs = [];
  for (const [type, det, lvl] of [['sawtooth', 0, 0.8], ['pulse12', 7, 0.5]]) {
    const o = ctx.createOscillator(); setOsc(ctx, o, type); o.detune.value = det;
    const og = ctx.createGain(); og.gain.value = lvl;
    // "hrr" — low, short, rattly
    o.frequency.setValueAtTime(240, t0);
    o.frequency.exponentialRampToValueAtTime(285, t0 + 0.09);
    // "ONK" — scoop up, then sag down
    o.frequency.setValueAtTime(300, t0 + 0.15);
    o.frequency.exponentialRampToValueAtTime(470, t0 + 0.23);
    o.frequency.exponentialRampToValueAtTime(400, t0 + 0.38);
    o.frequency.exponentialRampToValueAtTime(300, t0 + 0.55);
    o.connect(og).connect(mix);
    o.start(t0); o.stop(end + 0.05); oscs.push(o);
  }
  // vibrato on the ONK
  const lfo = ctx.createOscillator(); lfo.frequency.value = 7.5;
  const lfoG = ctx.createGain(); lfoG.gain.value = 0;
  lfoG.gain.setValueAtTime(0, t0 + 0.2); lfoG.gain.linearRampToValueAtTime(14, t0 + 0.3);
  lfo.connect(lfoG); for (const o of oscs) lfoG.connect(o.frequency);
  lfo.start(t0); lfo.stop(end + 0.05);
  // rattle (amplitude flutter) on the "hrr"
  const rat = ctx.createOscillator(); rat.frequency.value = 32; rat.type = 'triangle';
  const ratG = ctx.createGain(); ratG.gain.value = 0;
  ratG.gain.setValueAtTime(0.35 * vol, t0); ratG.gain.setValueAtTime(0, t0 + 0.12);
  rat.connect(ratG).connect(g.gain);
  rat.start(t0); rat.stop(t0 + 0.14);
  // amplitude: hrr (soft) — gap — ONK (loud, nasal)
  const p = g.gain;
  p.setValueAtTime(0, t0);
  p.linearRampToValueAtTime(vol * 0.45, t0 + 0.015);
  p.setValueAtTime(vol * 0.45, t0 + 0.08);
  p.linearRampToValueAtTime(0, t0 + 0.11);
  p.setValueAtTime(0, t0 + 0.15);
  p.linearRampToValueAtTime(vol, t0 + 0.18);
  p.setValueAtTime(vol * 0.95, t0 + 0.42);
  p.linearRampToValueAtTime(0, end);
  // formant opens up on the ONK ("o" → "a")
  f1.frequency.setValueAtTime(900, t0);
  f1.frequency.setValueAtTime(900, t0 + 0.15);
  f1.frequency.linearRampToValueAtTime(1300, t0 + 0.25);
  f1.frequency.linearRampToValueAtTime(1000, t0 + 0.55);
}

// ---------------------------------------------------------------- sounds
// Each: (c, state) where c = { ctx, out, t0 }. Note helpers use t relative to t0.
const N = (semis) => 440 * Math.pow(2, (semis - 9) / 12) / 2; // semis above C4 (C4 = 0)
const C5 = N(12), E5 = N(16), G5 = N(19), C6 = N(24);

const SOUNDS = {
  ui(c) {
    tone(c, { f: 1500, f2: 1100, type: 'triangle', dur: 0.025, vol: 0.7, a: 0.002 });
  },

  start(c) {
    // ding-dong: descending major third (E5 → C5), bell-ish
    bell(c, { t: 0, f: E5, dur: 0.55, vol: 0.4 });
    bell(c, { t: 0.32, f: C5, dur: 0.6, vol: 0.4 });
    // train pulls out: low rising hum + motor whine
    tone(c, { t: 0.55, f: 55, f2: 95, type: 'pulse25', dur: 0.35, hold: 0.25, a: 0.12, vol: 0.32 });
    tone(c, { t: 0.6, f: 220, f2: 380, type: 'triangle', dur: 0.3, hold: 0.2, a: 0.15, vol: 0.1 });
  },

  tick(c, st) {
    const now = c.wall;
    st.tickN = (now - (st.tickAt || -1e9) < 1200) ? Math.min((st.tickN || 0) + 1, 8) : 0;
    st.tickAt = now;
    const f = 1800 * Math.pow(2, st.tickN / 12);
    tone(c, { f, type: 'square', dur: 0.022, vol: 0.32, a: 0.001 });
    noise(c, { dur: 0.015, vol: 0.2, filter: 'highpass', f: 4000, a: 0.001 });
  },

  wrong(c) {
    for (const t of [0, 0.13]) {
      tone(c, { t, f: 140, f2: 120, type: 'square', dur: 0.07, hold: 0.03, vol: 0.32, a: 0.004 });
      tone(c, { t, f: 147, f2: 126, type: 'sawtooth', dur: 0.07, hold: 0.03, vol: 0.12, a: 0.004 });
    }
  },

  timeup(c) {
    // "aww": three descending notes, last one sags
    tone(c, { t: 0, f: N(19), type: 'pulse25', dur: 0.14, vol: 0.32 });
    tone(c, { t: 0.16, f: N(16), type: 'pulse25', dur: 0.14, vol: 0.32 });
    tone(c, { t: 0.32, f: N(12), f2: N(10), type: 'pulse25', dur: 0.35, hold: 0.05, vol: 0.32 });
    // brake hiss
    noise(c, { t: 0.42, dur: 0.6, a: 0.04, vol: 0.35, filter: 'highpass', f: 6000, f2: 2500, q: 0.7 });
  },

  hit1(c) {
    tone(c, { f: C6, type: 'square', dur: 0.14, vol: 0.45 });
    tone(c, { f: C6 * 2, type: 'triangle', dur: 0.09, vol: 0.2 });
  },
  hit2(c) {
    [G5, C6].forEach((f, i) => tone(c, { t: i * 0.07, f, type: 'square', dur: i ? 0.18 : 0.07, vol: 0.3 }));
  },
  hit3(c) {
    [C5, E5, G5].forEach((f, i) => tone(c, { t: i * 0.065, f, type: 'pulse25', dur: i === 2 ? 0.25 : 0.07, vol: 0.32 }));
    tone(c, { t: 0.13, f: C6, type: 'triangle', dur: 0.25, vol: 0.12 });
  },
  hit4(c) {
    [C5, E5, G5, C6].forEach((f, i) => tone(c, { t: i * 0.06, f, type: 'pulse25', dur: i === 3 ? 0.3 : 0.065, vol: 0.32 }));
    tone(c, { t: 0.18, f: G5 / 2, type: 'triangle', dur: 0.35, vol: 0.25 });
    // octave sparkle
    [C6 * 2, G5 * 4, C6 * 4].forEach((f, i) => tone(c, { t: 0.26 + i * 0.045, f, type: 'square', dur: 0.06, vol: 0.09 }));
  },
  hit5(c) {
    // triumphant fanfare: G4 C5 E5 G5 — E5 G5(long) with bass + harmony
    const seq = [[0, N(7), 0.06], [0.065, C5, 0.06], [0.13, E5, 0.06], [0.195, G5, 0.1], [0.31, E5, 0.06], [0.38, C6, 0.32]];
    seq.forEach(([t, f, d]) => {
      tone(c, { t, f, type: 'pulse25', dur: d, hold: d * 0.3, vol: 0.3 });
      tone(c, { t, f: f * 2, type: 'square', dur: d * 0.6, vol: 0.06 });
    });
    tone(c, { t: 0.38, f: G5, type: 'pulse12', dur: 0.32, hold: 0.05, vol: 0.14 });
    tone(c, { t: 0, f: N(0) / 2, type: 'triangle', dur: 0.2, vol: 0.3 });
    tone(c, { t: 0.38, f: N(0) / 2, type: 'triangle', dur: 0.32, hold: 0.05, vol: 0.3 });
    // shimmer tail
    for (let i = 0; i < 7; i++) tone(c, { t: 0.4 + i * 0.04, f: C6 * 2 * Math.pow(2, ((i * 7) % 12) / 12), type: 'sine', dur: 0.12, vol: 0.08 - i * 0.008 });
    // ...and a goose shows up to celebrate
    goose(c, 0.55, 0.55);
  },

  advance(c) {
    noise(c, { dur: 0.22, a: 0.05, vol: 0.28, filter: 'bandpass', f: 600, f2: 3000, q: 0.8 });
    for (const t of [0.2, 0.31]) {
      noise(c, { t, dur: 0.05, vol: 0.5, filter: 'lowpass', f: 900, a: 0.002 });
      tone(c, { t, f: 90, f2: 55, type: 'triangle', dur: 0.05, vol: 0.3, a: 0.002 });
    }
  },

  arrive(c) {
    [C5, E5, G5].forEach((f, i) => bell(c, { t: i * 0.18, f, dur: 0.5, vol: 0.3 }));
    bell(c, { t: 0.6, f: C6, dur: 1.2, vol: 0.38 });
    tone(c, { t: 0.6, f: C5 / 2, type: 'triangle', dur: 0.9, vol: 0.18 });
  },

  honk(c) { goose(c, 0, 0.7); },
};

export const SOUND_NAMES = Object.keys(SOUNDS);

// Master chain: gain → compressor → destination.
function buildChain(ctx) {
  const master = ctx.createGain(); master.gain.value = MASTER_GAIN;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -10; comp.knee.value = 6; comp.ratio.value = 6;
  comp.attack.value = 0.003; comp.release.value = 0.15;
  master.connect(comp).connect(ctx.destination);
  return master;
}

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

// ---------------------------------------------------------------- public
export function createAudio() {
  let ctx = null, master = null, enabled = true;
  const state = {};

  const api = {
    unlock() {
      try {
        if (!ctx) {
          const C = AC(); if (!C) return;
          ctx = new C(); master = buildChain(ctx);
        }
        if (ctx.state === 'suspended' && ctx.resume) ctx.resume().catch(() => {});
      } catch { ctx = null; master = null; }
    },
    setEnabled(v) {
      enabled = !!v;
      try {
        if (master && ctx) {
          const t = ctx.currentTime;
          master.gain.cancelScheduledValues(t);
          master.gain.setValueAtTime(master.gain.value, t);
          master.gain.linearRampToValueAtTime(enabled ? MASTER_GAIN : 0, t + 0.03);
        }
      } catch {}
    },
    get enabled() { return enabled; },
    play(name) {
      try {
        if (!enabled || !ctx || !master || ctx.state !== 'running') return;
        const fn = Object.prototype.hasOwnProperty.call(SOUNDS, name) && SOUNDS[name];
        if (!fn) return;
        fn({ ctx, out: master, t0: ctx.currentTime + 0.01, wall: now() }, state);
      } catch {}
    },
  };
  return api;
}

// Render one sound into an OfflineAudioContext (tests / tooling). Resolves to AudioBuffer, or null.
export async function renderOffline(name, seconds = 2.2, sampleRate = 44100) {
  try {
    const O = OAC(); const fn = SOUNDS[name];
    if (!O || !fn) return null;
    const ctx = new O(1, Math.ceil(seconds * sampleRate), sampleRate);
    fn({ ctx, out: buildChain(ctx), t0: 0.01, wall: now() }, {});
    return await ctx.startRendering();
  } catch { return null; }
}
