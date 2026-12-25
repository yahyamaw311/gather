// Petite boîte à outils de synthèse : oscillateurs, cordes pincées, FM, percussions, filtres, réverbération.
import { writeFileSync } from 'node:fs';

export const SR = 22050;
const TAU = Math.PI * 2;

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NOTES = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
/** « A4 » → 440 */
export function hz(note) {
  if (typeof note === 'number') return note;
  const m = /^([A-G][#b]?)(-?\d)$/.exec(note);
  return 440 * 2 ** ((NOTES[m[1]] + (Number(m[2]) + 1) * 12 - 69) / 12);
}

const len = (s) => Math.max(1, Math.round(s * SR));

/** Enveloppe ADSR en secondes. */
export function env(n, { a = 0.005, d = 0.1, s = 0.6, r = 0.08 } = {}) {
  const out = new Float32Array(n);
  const A = a * SR, D = d * SR, R = r * SR;
  for (let i = 0; i < n; i++) {
    let v = i < A ? i / A : i < A + D ? 1 - ((1 - s) * (i - A)) / D : s;
    const left = n - i;
    if (left < R) v *= left / R;
    out[i] = v;
  }
  return out;
}

const WAVES = {
  sine: (p) => Math.sin(TAU * p),
  tri: (p) => 1 - 4 * Math.abs(((p + 0.25) % 1) - 0.5),
  saw: (p) => 2 * (p % 1) - 1,
  square: (p) => (p % 1 < 0.5 ? 1 : -1),
  pulse: (p) => (p % 1 < 0.22 ? 1 : -1),
};

export function tone(freq, dur, o = {}) {
  const { type = 'sine', to, detune = 0, vib = 0, vibRate = 5.5, vibDelay = 0.1, curve = 1 } = o;
  const n = len(dur), e = env(n, o), f0 = hz(freq), f1 = to === undefined ? f0 : hz(to);
  const out = new Float32Array(n), w = WAVES[type];
  const voices = detune ? [2 ** (-detune / 1200), 1, 2 ** (detune / 1200)] : [1];
  const ph = voices.map((_, i) => i * 0.31);
  for (let i = 0; i < n; i++) {
    const t = i / SR, k = (i / n) ** curve;
    let f = f0 * (f1 / f0) ** k;
    if (vib && t > vibDelay) f *= 1 + vib * Math.sin(TAU * vibRate * t);
    let v = 0;
    for (let j = 0; j < voices.length; j++) {
      ph[j] = (ph[j] + (f * voices[j]) / SR) % 1;
      v += w(ph[j]);
    }
    out[i] = (v / voices.length) * e[i];
  }
  return out;
}

/** Cloches, marimba, vibraphone, steel-drum… selon le rapport et l'indice de modulation. */
export function fm(freq, dur, { ratio = 1.41, index = 3, idxDecay = 0.2, decay = 0.6, attack = 0.002, trem = 0 } = {}) {
  const n = len(dur), f = hz(freq), out = new Float32Array(n);
  let pc = 0, pm = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    pm += (f * ratio) / SR;
    pc += f / SR;
    let amp = Math.min(1, t / attack) * Math.exp(-t / decay);
    if (trem) amp *= 1 - 0.3 + 0.3 * Math.cos(TAU * trem * t);
    out[i] = Math.sin(TAU * pc + index * Math.exp(-t / idxDecay) * Math.sin(TAU * pm)) * amp;
  }
  fadeEnd(out);
  return out;
}

/** Corde pincée (Karplus-Strong). */
export function pluck(freq, dur, { damp = 0.996, bright = 0.5, seed = 1, body = 0 } = {}) {
  const n = len(dur), f = hz(freq), out = new Float32Array(n), r = rng(seed + Math.round(f * 7));
  const period = SR / f, size = Math.max(2, Math.floor(period)), frac = period - size;
  const line = new Float32Array(size + 1);
  let lp = 0;
  for (let i = 0; i <= size; i++) {
    lp += (r() * 2 - 1 - lp) * (0.15 + bright * 0.85);
    line[i] = lp;
  }
  let idx = 0, prev = 0;
  for (let i = 0; i < n; i++) {
    const a = line[idx], b = line[(idx + 1) % (size + 1)];
    const v = a * (1 - frac) + b * frac;
    const y = (v + prev) * 0.5 * damp;
    prev = v;
    line[idx] = y;
    idx = (idx + 1) % (size + 1);
    out[i] = v;
  }
  if (body) mixInto(out, tone(f, dur, { type: 'sine', a: 0.004, d: dur * 0.6, s: 0.1, r: 0.05 }), 0, body);
  fadeEnd(out);
  return out;
}

export function noise(dur, o = {}) {
  const { seed = 7, color = 'white' } = o;
  const n = len(dur), r = rng(seed), out = new Float32Array(n), e = env(n, o);
  let b = 0;
  for (let i = 0; i < n; i++) {
    const w = r() * 2 - 1;
    if (color === 'brown') {
      b = (b + 0.02 * w) / 1.02;
      out[i] = b * 3.5 * e[i];
    } else out[i] = w * e[i];
  }
  return out;
}

/** Bruit parfaitement bouclable : on fond la fin dans le début. */
export function loopNoise(dur, o = {}) {
  const n = len(dur), x = len(1.2), raw = noise(dur + 1.2, { ...o, a: 0, d: 0, s: 1, r: 0 });
  const out = raw.slice(0, n);
  for (let i = 0; i < x; i++) {
    const k = i / x;
    out[i] = raw[i] * Math.sqrt(k) + raw[n + i] * Math.sqrt(1 - k);
  }
  return out;
}

/** Filtre biquad ; `freq` peut être une fonction (t, 0..1) → Hz. `loop` : deux passages pour un état stable. */
export function filter(input, type, freq, q = 0.8, loop = false) {
  const n = input.length, out = new Float32Array(n), dyn = typeof freq === 'function';
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0, b0, b1, b2, a1, a2;
  const set = (f) => {
    const w = (TAU * Math.min(SR * 0.45, Math.max(20, f))) / SR, c = Math.cos(w), al = Math.sin(w) / (2 * q), a0 = 1 + al;
    if (type === 'lp') [b0, b1, b2] = [(1 - c) / 2, 1 - c, (1 - c) / 2];
    else if (type === 'hp') [b0, b1, b2] = [(1 + c) / 2, -(1 + c), (1 + c) / 2];
    else [b0, b1, b2] = [al, 0, -al];
    b0 /= a0; b1 /= a0; b2 /= a0;
    a1 = (-2 * c) / a0; a2 = (1 - al) / a0;
  };
  if (!dyn) set(freq);
  for (let pass = 0; pass < (loop ? 2 : 1); pass++) {
    for (let i = 0; i < n; i++) {
      if (dyn && i % 32 === 0) set(freq(i / SR, i / n));
      const x = input[i], y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1; x1 = x; y2 = y1; y1 = y;
      out[i] = y;
    }
  }
  return out;
}

export function fadeEnd(buf, s = 0.012) {
  const n = Math.min(buf.length, len(s));
  for (let i = 0; i < n; i++) buf[buf.length - 1 - i] *= i / n;
  return buf;
}

export function gain(buf, g) {
  const out = new Float32Array(buf.length);
  for (let i = 0; i < buf.length; i++) out[i] = buf[i] * (typeof g === 'function' ? g(i / SR, i / buf.length) : g);
  return out;
}

export function drive(buf, k) {
  const out = new Float32Array(buf.length), m = Math.tanh(k);
  for (let i = 0; i < buf.length; i++) out[i] = Math.tanh(buf[i] * k) / m;
  return out;
}

export function mixInto(dst, src, at = 0, g = 1, loop = false) {
  const o = Math.round(at * SR);
  for (let i = 0; i < src.length; i++) {
    let j = o + i;
    if (loop) j = ((j % dst.length) + dst.length) % dst.length;
    else if (j < 0 || j >= dst.length) continue;
    dst[j] += src[i] * g;
  }
  return dst;
}

export function mix(dur, parts) {
  const out = new Float32Array(len(dur));
  for (const [src, at = 0, g = 1] of parts) mixInto(out, src, at, g);
  return out;
}

/** Réverbération de Schroeder ; en boucle, la queue se replie sur le début. */
export function reverb(buf, { size = 1, decay = 0.78, wet = 0.25, tail = 0.6, loop = false, damp = 0.35 } = {}) {
  const n = loop ? buf.length : buf.length + len(tail);
  const src = new Float32Array(n);
  src.set(buf);
  const sum = new Float32Array(n), passes = loop ? 2 : 1;
  for (const base of [1116, 1188, 1277, 1356, 1422, 1491]) {
    const d = Math.round((base * size * SR) / 44100), line = new Float32Array(d);
    let k = 0, lp = 0;
    for (let p = 0; p < passes; p++) {
      for (let i = 0; i < n; i++) {
        const y = line[k];
        lp = y * (1 - damp) + lp * damp;
        line[k] = src[i] + lp * decay;
        k = (k + 1) % d;
        if (p === passes - 1) sum[i] += y / 6;
      }
    }
  }
  let x = sum;
  for (const base of [225, 556, 441]) {
    const d = Math.round((base * SR) / 44100), line = new Float32Array(d), y = new Float32Array(n);
    let k = 0;
    for (let p = 0; p < passes; p++) {
      for (let i = 0; i < n; i++) {
        const b = line[k];
        y[i] = b - x[i] * 0.5;
        line[k] = x[i] + b * 0.5;
        k = (k + 1) % d;
      }
    }
    x = y;
  }
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = src[i] * (1 - wet * 0.4) + x[i] * wet * 1.6;
  if (!loop) fadeEnd(out, Math.min(0.25, tail * 0.5));
  return out;
}

// --- Percussions ---------------------------------------------------------------------------------
export const kick = (g = 1, f = 48) => gain(tone(f * 3.2, 0.26, { to: f, curve: 0.35, a: 0.001, d: 0.24, s: 0, r: 0.03 }), g);
export const snare = (g = 1, seed = 3) => gain(mix(0.2, [
  [filter(noise(0.2, { seed, a: 0.001, d: 0.15, s: 0, r: 0.03 }), 'hp', 1400), 0, 0.8],
  [tone(190, 0.12, { to: 140, a: 0.001, d: 0.1, s: 0, r: 0.02 }), 0, 0.6],
]), g);
export const hat = (g = 1, d = 0.045, seed = 5) => gain(filter(noise(d + 0.02, { seed, a: 0.001, d, s: 0, r: 0.01 }), 'hp', 6500), g);
export const shaker = (g = 1, seed = 9) => gain(filter(noise(0.09, { seed, a: 0.03, d: 0.05, s: 0, r: 0.01 }), 'bp', 5200, 1.2), g * 1.6);
export const clap = (g = 1, seed = 11) => {
  const out = new Float32Array(len(0.22));
  for (const [t, v] of [[0, 0.6], [0.011, 0.7], [0.023, 1]]) mixInto(out, filter(noise(0.17, { seed: seed + t * 1000, a: 0.001, d: 0.1, s: 0, r: 0.02 }), 'bp', 1500, 0.9), t, v * g * 1.4);
  return out;
};
export const wood = (f = 900, g = 1) => gain(fm(f, 0.14, { ratio: 2.7, index: 1.4, idxDecay: 0.012, decay: 0.03 }), g);

// --- Boucles et écriture ---------------------------------------------------------------------------
export class Loop {
  constructor(bpm, beats) {
    this.beat = 60 / bpm;
    this.buf = new Float32Array(len(this.beat * beats));
    this.seconds = this.buf.length / SR;
  }
  at(beat, src, g = 1) {
    mixInto(this.buf, src, beat * this.beat, g, true);
    return this;
  }
  /** « x..x » : un pas par caractère. */
  pattern(str, step, make, g = 1, start = 0) {
    [...str.replace(/[\s|]/g, '')].forEach((c, i) => {
      if (c !== '.') this.at(start + i * step, make(c, i), g * (c === 'o' ? 0.55 : 1));
    });
    return this;
  }
  add(buf, g = 1) {
    mixInto(this.buf, buf, 0, g, true);
    return this;
  }
}

export function normalize(buf, peakDb = -3) {
  let p = 0, dc = 0;
  for (const v of buf) dc += v;
  dc /= buf.length;
  for (const v of buf) p = Math.max(p, Math.abs(v - dc));
  const g = p > 0 ? 10 ** (peakDb / 20) / p : 0;
  const out = new Float32Array(buf.length);
  for (let i = 0; i < buf.length; i++) out[i] = (buf[i] - dc) * g;
  return out;
}

export function writeWav(path, buf) {
  const data = Buffer.alloc(44 + buf.length * 2);
  data.write('RIFF', 0); data.writeUInt32LE(36 + buf.length * 2, 4); data.write('WAVEfmt ', 8);
  data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(1, 22);
  data.writeUInt32LE(SR, 24); data.writeUInt32LE(SR * 2, 28); data.writeUInt16LE(2, 32); data.writeUInt16LE(16, 34);
  data.write('data', 36); data.writeUInt32LE(buf.length * 2, 40);
  for (let i = 0; i < buf.length; i++) data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, buf[i])) * 32767), 44 + i * 2);
  writeFileSync(path, data);
}
