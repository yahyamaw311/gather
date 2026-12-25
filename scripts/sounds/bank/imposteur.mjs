import { Loop, drive, filter, fm, gain, hat, kick, loopNoise, mix, mixInto, noise, reverb, tone } from '../dsp.mjs';
const buzz = (d, o = {}) => filter(tone(100, d, { type: 'square', detune: 9, a: 0.004, d: 0.05, s: 0.7, r: 0.06, ...o }), 'bp', 1500, 0.7);
const thud = (g = 1) => gain(mix(0.6, [[kick(1, 38), 0, 1], [filter(noise(0.3, { a: 0.001, d: 0.2, s: 0, r: 0.05 }), 'lp', 500), 0, 1.6]]), g);
export default {
  ambience: () => {
    const l = new Loop(84, 32);
    const roots = ['A1', 'A1', 'F1', 'E1'];
    roots.forEach((r, k) => {
      const b = k * 8;
      const pad = tone(r, l.beat * 8.4, { type: 'saw', detune: 11, a: 1.1, d: 0.5, s: 0.8, r: 1.2 });
      l.at(b, filter(pad, 'lp', (t) => 170 + 130 * Math.sin((t * Math.PI) / (l.beat * 8)), 1.4), 0.55);
      l.pattern('x.xo.xo.x.xo.xoo', 0.5, () => filter(tone(r, 0.26, { type: 'pulse', a: 0.004, d: 0.18, s: 0.1, r: 0.05 }), 'lp', 420, 2.5), 0.4, b);
      l.at(b + 3.5, fm(['E5', 'C5', 'A4', 'G#4'][k], 2.6, { ratio: 1.41, index: 2.2, idxDecay: 0.7, decay: 1.1 }), 0.09);
      l.at(b + 6, fm(['Bb4', 'E5', 'F5', 'D5'][k], 2.2, { ratio: 1.41, index: 1.5, idxDecay: 0.5, decay: 0.9 }), 0.055);
    });
    l.pattern('x.......o.......'.repeat(4), 0.5, () => kick(1, 40), 0.42);
    l.pattern('o.oxo.oxo.oxo.xx'.repeat(4), 0.5, (_, i) => hat(1, 0.03, 60 + (i % 7)), 0.05);
    l.buf = reverb(l.buf, { loop: true, wet: 0.35, size: 1.6, decay: 0.84 });
    const hum = filter(tone(100, l.seconds, { type: 'square', a: 0, d: 0, s: 1, r: 0 }), 'bp', 300, 2, true);
    return l.add(hum, 0.012).add(filter(loopNoise(l.seconds, { seed: 12 }), 'bp', 2600, 0.5, true), 0.006).buf;
  },
  tap: () => ({ buf: mix(0.09, [[filter(noise(0.05, { a: 0.001, d: 0.03, s: 0, r: 0.01 }), 'bp', 2400, 1.4), 0, 1], [tone(170, 0.07, { type: 'square', a: 0.001, d: 0.05, s: 0, r: 0.01 }), 0, 0.3]]), peak: -9 }),
  neon: () => {
    const out = new Float32Array(Math.round(22050 * 0.9));
    for (const [t, d, g] of [[0, 0.05, 0.8], [0.09, 0.03, 0.5], [0.17, 0.09, 0.9], [0.33, 0.5, 1]]) mixInto(out, buzz(d), t, g);
    return { buf: reverb(out, { wet: 0.2 }), peak: -7 };
  },
  reveal: () => reverb(mix(1.5, [[thud(1), 0, 1], [filter(tone('A2', 1.3, { type: 'saw', detune: 18, a: 0.01, d: 0.6, s: 0.35, r: 0.5 }), 'lp', (t) => 2600 * Math.exp(-t * 2.5) + 250, 1.6), 0.02, 0.6], [buzz(0.25), 0, 0.5], [fm('E5', 1.2, { ratio: 1.41, index: 4, idxDecay: 0.4, decay: 0.6 }), 0.05, 0.25]]), { wet: 0.4, size: 1.5, tail: 0.9 }),
  tick: () => ({ buf: mix(0.1, [[filter(noise(0.03, { a: 0.0005, d: 0.02, s: 0, r: 0.005 }), 'bp', 3800, 3), 0, 1], [tone(820, 0.04, { a: 0.001, d: 0.03, s: 0, r: 0.005 }), 0, 0.4]]), peak: -8 }),
  heartbeat: () => mix(0.6, [[kick(1, 42), 0, 1], [kick(1, 38), 0.2, 0.75]]),
  vote: () => reverb(mix(0.5, [[thud(1), 0, 0.9], [filter(noise(0.12, { a: 0.001, d: 0.09, s: 0, r: 0.02 }), 'bp', 900, 1), 0, 1]]), { wet: 0.25 }),
  good: () => reverb(mix(0.8, [['A4', 0], ['E5', 0.09], ['A5', 0.18]].map(([n, t]) => [filter(tone(n, 0.5, { type: 'pulse', detune: 6, a: 0.003, d: 0.3, s: 0.1, r: 0.1 }), 'lp', 3000), t, 0.5])), { wet: 0.35 }),
  error: () => reverb(drive(mix(0.6, [[tone('A2', 0.5, { type: 'saw', to: 'E2', detune: 25, a: 0.004, d: 0.3, s: 0.4, r: 0.12 }), 0, 0.7], [buzz(0.3), 0, 0.5]]), 2), { wet: 0.2 }),
  siren: () => ({ buf: reverb(filter(tone(520, 1.9, { type: 'saw', a: 0.2, d: 0.2, s: 0.8, r: 0.5, vib: 0.22, vibRate: 1.1, vibDelay: 0 }), 'bp', 900, 0.9), { wet: 0.55, size: 1.8, tail: 1 }), peak: -8 }),
  victory: () => reverb(mix(2.2, [[thud(1), 0, 0.8], ...[['A3', 0], ['C4', 0], ['E4', 0], ['A4', 0.3], ['C5', 0.45], ['E5', 0.6], ['A5', 0.9]].map(([n, t]) => [filter(tone(n, 1.2, { type: 'saw', detune: 10, a: 0.006, d: 0.6, s: 0.3, r: 0.3 }), 'lp', (x) => 3600 * Math.exp(-x * 1.6) + 400, 1.2), t, 0.35])]), { wet: 0.4, size: 1.5, tail: 1 }),
};
