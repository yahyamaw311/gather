import { Loop, clap, filter, fm, gain, hat, kick, mix, noise, pluck, reverb, shaker, tone } from '../dsp.mjs';
const chord = (notes, d) => mix(d + 0.05, notes.map((n) => [filter(tone(n, d, { type: 'saw', detune: 11, a: 0.01, d: 0.2, s: 0.5, r: 0.08 }), 'lp', (t) => 700 + 1500 * Math.exp(-t * 6), 1.2), 0, 1 / notes.length]));
const glass = (f, d = 0.5, g = 1) => gain(fm(f, d, { ratio: 2.76, index: 1.1, idxDecay: 0.05, decay: d * 0.35 }), g);
export default {
  ambience: () => {
    const l = new Loop(118, 32);
    const prog = [['A3', 'C4', 'E4', 'G4'], ['D4', 'F4', 'A4', 'C5'], ['F3', 'A3', 'C4', 'E4'], ['G3', 'B3', 'D4', 'F4']];
    const roots = ['A1', 'D2', 'F1', 'G1'];
    for (let r = 0; r < 2; r++) prog.forEach((c, k) => {
      const b = r * 16 + k * 4;
      [0.5, 1.5, 2, 2.75, 3.5].forEach((t, i) => l.at(b + t, chord(c, i === 2 ? 0.3 : 0.18), 0.4));
      [0.5, 1.25, 2.5, 3.25].forEach((t) => l.at(b + t, filter(tone(roots[k], 0.24, { type: 'tri', a: 0.005, d: 0.15, s: 0.5, r: 0.04 }), 'lp', 500), 0.55));
      if (r) [[0, 'E5'], [0.75, 'G5'], [1.5, 'A5'], [2.5, 'C6']].forEach(([t, n], i) => (i + k) % 3 && l.at(b + t, fm(n, 0.6, { ratio: 1, index: 0.8, idxDecay: 0.2, decay: 0.25 }), 0.09));
    });
    for (let b = 0; b < 32; b++) {
      l.at(b, kick(1, 48), 0.55).at(b + 0.5, hat(1, 0.09, 130 + (b % 4)), 0.09);
      if (b % 2) l.at(b, clap(1, 60 + (b % 6)), 0.2);
    }
    l.pattern('xoxxoxxo'.repeat(16), 0.25, (_, i) => shaker(1, 140 + (i % 5)), 0.045);
    return reverb(l.buf, { loop: true, wet: 0.16 });
  },
  tap: () => ({ buf: tone(620, 0.07, { to: 930, a: 0.002, d: 0.05, s: 0, r: 0.01 }), peak: -9 }),
  clink: () => ({ buf: glass(2350, 0.14), peak: -10 }),
  spin: () => ({ buf: filter(noise(0.6, { a: 0.06, d: 0.2, s: 0.35, r: 0.25 }), 'bp', (t) => 1800 - t * 1500, 1), peak: -10 }),
  reveal: () => reverb(mix(1.2, [...['A4', 'C5', 'E5', 'G5', 'B5'].map((n, i) => [fm(n, 0.7, { ratio: 1, index: 1.2, idxDecay: 0.2, decay: 0.35 }), i * 0.055, 0.5]), [chord(['A3', 'E4', 'G4', 'B4'], 0.8), 0.28, 0.6], [glass(3100, 0.6), 0.3, 0.3]]), { wet: 0.35 }),
  tick: () => ({ buf: glass(1650, 0.09), peak: -9 }),
  good: () => reverb(mix(0.8, [[glass(1980, 0.5), 0, 0.6], [glass(2640, 0.6), 0.07, 0.6], [chord(['A4', 'C5', 'E5'], 0.25), 0.02, 0.5]]), { wet: 0.25 }),
  error: () => mix(0.5, [[tone(330, 0.2, { type: 'tri', to: 262, a: 0.01, d: 0.1, s: 0.5, r: 0.06 }), 0, 0.7], [tone(247, 0.28, { type: 'tri', to: 175, a: 0.01, d: 0.1, s: 0.5, r: 0.08 }), 0.2, 0.7]]),
  victory: () => reverb(mix(2.1, [[filter(tone(392, 0.9, { type: 'saw', to: 415, a: 0.03, d: 0.1, s: 0.8, r: 0.12, vib: 0.05, vibRate: 24, vibDelay: 0 }), 'bp', 1300, 0.8), 0, 0.7], [clap(1), 0.9, 0.5], [clap(1, 13), 1.1, 0.5], [kick(1, 48), 0.9, 0.7], ...['A4', 'C5', 'E5', 'A5'].map((n, i) => [fm(n, 1, { ratio: 1, index: 1.2, idxDecay: 0.3, decay: 0.5 }), 0.9 + i * 0.06, 0.4]), [filter(noise(0.5, { a: 0.001, d: 0.4, s: 0, r: 0.05 }), 'hp', 5000), 0.9, 0.25]]), { wet: 0.3 }),
};
