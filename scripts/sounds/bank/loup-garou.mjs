import { Loop, SR, filter, fm, gain, kick, loopNoise, mix, mixInto, noise, pluck, reverb, rng, tone } from '../dsp.mjs';
const TAU = Math.PI * 2;
const voice = (n, d, g = 1) => {
  const s = tone(n, d, { type: 'saw', detune: 8, a: d * 0.35, d: 0.3, s: 0.85, r: d * 0.35, vib: 0.006, vibRate: 5, vibDelay: 0.4 });
  return gain(mix(d, [[filter(s, 'bp', 620, 3), 0, 1], [filter(s, 'bp', 1050, 4), 0, 0.5], [filter(s, 'lp', 400), 0, 0.5]]), g);
};
const howl = (d = 2.6, base = 330) => {
  const n = Math.round(d * SR), out = new Float32Array(n);
  let p = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n, f = base * (t < 0.18 ? 0.72 + 1.55 * t : t < 0.7 ? 1 + 0.03 * Math.sin(TAU * 4.6 * t * d) : 1 - (t - 0.7) * 1.1);
    p += f / SR;
    out[i] = (Math.sin(TAU * p) + 0.32 * Math.sin(TAU * 2 * p) + 0.12 * Math.sin(TAU * 3 * p)) * Math.sin(Math.PI * t ** 0.7) ** 1.2;
  }
  return out;
};
const owl = () => mix(1.5, [[tone(390, 0.22, { to: 360, a: 0.05, d: 0.1, s: 0.7, r: 0.1 }), 0, 0.8], [tone(400, 0.55, { to: 350, a: 0.08, d: 0.2, s: 0.7, r: 0.25, vib: 0.02, vibRate: 9 }), 0.42, 1]]);
const crickets = (d, f, seed) => {
  const n = Math.round(d * SR), out = new Float32Array(n), r = rng(seed);
  for (let c = 0; c < d / 0.75; c++) {
    if (r() < 0.25) continue;
    const at = c * 0.75 + r() * 0.12;
    for (let k = 0; k < 3; k++) mixInto(out, tone(f, 0.045, { a: 0.012, d: 0.02, s: 0.5, r: 0.015 }), at + k * 0.062, 0.7 + r() * 0.3);
  }
  return out;
};
const bell = (n = 'D3', d = 3) => mix(d, [[fm(n, d, { ratio: 2.76, index: 2.8, idxDecay: 0.7, decay: d * 0.4 }), 0, 1], [fm(n, d, { ratio: 1.19, index: 1.2, idxDecay: 1, decay: d * 0.3 }), 0, 0.5]]);
const bird = (seed) => {
  const r = rng(seed), out = new Float32Array(SR);
  let t = 0;
  for (let i = 0; i < 4 + r() * 4; i++) {
    const f = 2400 + r() * 1700;
    mixInto(out, tone(f, 0.07, { to: f * (r() > 0.5 ? 1.25 : 0.8), a: 0.01, d: 0.03, s: 0.6, r: 0.02 }), t, 0.5 + r() * 0.5);
    t += 0.08 + r() * 0.07;
  }
  return out;
};
export default {
  // Dense à dessein : elle doit couvrir les gestes des joueurs réveillés.
  ambience: () => {
    const l = new Loop(60, 28), s = l.seconds;
    l.add(filter(loopNoise(s, { seed: 21 }), 'bp', (t) => 420 + 260 * Math.sin((TAU * 2 * t) / s) + 120 * Math.sin((TAU * 5 * t) / s), 0.8, true), 0.5);
    l.add(gain(filter(loopNoise(s, { seed: 22, color: 'brown' }), 'lp', 320, 0.7, true), (t) => 0.75 + 0.25 * Math.sin((TAU * 3 * t) / s)), 0.75);
    l.add(gain(filter(loopNoise(s, { seed: 23 }), 'hp', 3500, 0.7, true), (t) => 0.35 + 0.3 * Math.sin((TAU * 4 * t) / s + 1)), 0.045);
    l.add(crickets(s, 4150, 5), 0.06).add(crickets(s, 4620, 6), 0.04);
    [['D3', 'A3', 'F4'], ['Bb2', 'F3', 'D4'], ['G2', 'D3', 'Bb3'], ['A2', 'E3', 'C#4']].forEach((c, k) => c.forEach((n) => l.at(k * 7, voice(n, 8.4), 0.13)));
    l.at(4, owl(), 0.09).at(17.5, owl(), 0.06);
    l.at(11, reverb(howl(3), { wet: 0.8, size: 2, tail: 2 }), 0.05);
    l.at(0, kick(1, 34), 0.25).at(14, kick(1, 34), 0.2);
    return { buf: reverb(l.buf, { loop: true, wet: 0.3, size: 1.8, decay: 0.84 }), peak: -4 };
  },
  ambienceJour: () => {
    const l = new Loop(112, 36);
    const mel = 'D4 . F4 | A4 . G4 | F4 . E4 | D4 . . | C4 . E4 | G4 . F4 | E4 . C4 | D4 . .'.replace(/\|/g, '').split(/\s+/);
    const roots = ['D3', 'D3', 'Bb2', 'D3', 'C3', 'C3', 'A2', 'D3'];
    mel.forEach((n, i) => n !== '.' && l.at(i, pluck(n, 1.3, { damp: 0.995, bright: 0.45, seed: 3 }), 0.42));
    for (let m = 0; m < 12; m++) {
      const r = roots[m % 8];
      l.at(m * 3, pluck(r, 1.8, { damp: 0.996, bright: 0.2 }), 0.34).at(m * 3 + 1, pluck(r, 0.6, { damp: 0.99, bright: 0.3, seed: 8 }), 0.13).at(m * 3 + 2, pluck(r, 0.6, { damp: 0.99, bright: 0.3, seed: 9 }), 0.13);
      if (m >= 8) l.at(m * 3, pluck(['A4', 'F4', 'E4', 'D4'][m - 8], 1.6, { damp: 0.996, bright: 0.5, seed: 4 }), 0.36);
    }
    [1, 7.4, 13, 20.6, 27, 32].forEach((b, i) => l.at(b, bird(30 + i), 0.05));
    l.buf = reverb(l.buf, { loop: true, wet: 0.3, size: 1.2 });
    return l.add(filter(loopNoise(l.seconds, { seed: 26 }), 'bp', 900, 0.4, true), 0.012).buf;
  },
  tap: () => ({ buf: pluck('A4', 0.22, { damp: 0.985, bright: 0.4 }), peak: -9 }),
  reveal: () => reverb(mix(1.6, [[voice('D4', 1.4), 0, 0.5], [voice('A4', 1.4), 0.08, 0.4], [fm('D5', 1.4, { ratio: 3.5, index: 1.5, idxDecay: 0.2, decay: 0.7 }), 0.05, 0.4], [fm('A5', 1.2, { ratio: 3.5, index: 1.2, idxDecay: 0.2, decay: 0.6 }), 0.18, 0.3]]), { wet: 0.5, size: 1.8, tail: 1.2 }),
  tick: () => ({ buf: fm(620, 0.1, { ratio: 1.8, index: 2, idxDecay: 0.01, decay: 0.025 }), peak: -8 }),
  howl: () => reverb(mix(3, [[howl(2.8, 340), 0, 1], [howl(2.2, 410), 0.55, 0.35]]), { wet: 0.6, size: 2, tail: 1.4 }),
  bell: () => reverb(bell('D3', 3), { wet: 0.4, size: 1.8, tail: 1 }),
  dawn: () => reverb(mix(3.4, [[tone(620, 0.16, { type: 'saw', to: 760, a: 0.02, d: 0.05, s: 0.7, r: 0.05 }), 0, 0.22], [tone(800, 0.14, { type: 'saw', to: 900, a: 0.02, d: 0.05, s: 0.7, r: 0.05 }), 0.2, 0.22], [tone(980, 0.75, { type: 'saw', to: 620, curve: 2, a: 0.04, d: 0.2, s: 0.7, r: 0.25, vib: 0.03, vibRate: 11 }), 0.38, 0.24], [bell('A3', 2), 1.2, 0.5], [bird(41), 1.5, 0.12], [bird(42), 2.2, 0.1]]), { wet: 0.4, size: 1.5, tail: 0.8 }),
  death: () => reverb(mix(2.4, [[kick(1, 34), 0, 1], [kick(1, 34), 0.42, 0.7], [bell('D2', 2.3), 0.05, 0.8], [voice('D3', 2), 0.1, 0.4], [voice('Ab3', 2), 0.1, 0.3]]), { wet: 0.5, size: 1.9, tail: 1.2 }),
  vote: () => reverb(mix(0.5, [[kick(1, 60), 0, 0.8], [filter(noise(0.1, { a: 0.001, d: 0.07, s: 0, r: 0.02 }), 'bp', 700, 1.2), 0, 1]]), { wet: 0.3 }),
  good: () => reverb(mix(1, ['D4', 'F4', 'A4', 'D5'].map((n, i) => [pluck(n, 0.8, { damp: 0.996, bright: 0.5 }), i * 0.09, 0.6])), { wet: 0.35 }),
  error: () => reverb(mix(0.9, [[pluck('Eb3', 0.8, { damp: 0.995, bright: 0.35 }), 0, 0.8], [pluck('A2', 0.8, { damp: 0.995, bright: 0.35 }), 0.1, 0.8]]), { wet: 0.35 }),
  victory: () => reverb(mix(3, [[bell('D3', 2.8), 0, 0.5], ...['D3', 'A3', 'D4', 'F#4', 'A4'].map((n) => [voice(n, 2.6), 0, 0.3]), ...['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5'].map((n, i) => [pluck(n, 1.4, { damp: 0.997, bright: 0.6 }), 0.2 + i * 0.12, 0.45])]), { wet: 0.45, size: 1.6, tail: 1.2 }),
  victoryLoups: () => reverb(mix(3.4, [[howl(2.8, 300), 0, 0.8], [howl(2.5, 380), 0.5, 0.5], [howl(2.2, 450), 0.9, 0.3], [kick(1, 36), 0, 0.8], [voice('D3', 3), 0, 0.35], [voice('Bb2', 3), 0, 0.35]]), { wet: 0.55, size: 2, tail: 1.4 }),
};
