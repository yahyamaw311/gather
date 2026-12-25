import { Loop, clap, filter, fm, gain, hz, kick, loopNoise, mix, noise, pluck, reverb, shaker, tone, wood } from '../dsp.mjs';
const marimba = (n, d = 0.5) => fm(n, d, { ratio: 3.93, index: 1.6, idxDecay: 0.03, decay: d * 0.45 });
export default {
  ambience: () => {
    const l = new Loop(96, 32);
    const chords = [['C4', 'E4', 'G4', 'B4'], ['A3', 'C4', 'E4', 'G4'], ['F3', 'A3', 'C4', 'E4'], ['G3', 'B3', 'D4', 'E4']];
    const bass = ['C2', 'A1', 'F1', 'G1'];
    const order = [0, 2, 1, 3, 2, 1, 3, 2];
    for (let r = 0; r < 2; r++) chords.forEach((c, k) => {
      const b = r * 16 + k * 4;
      order.forEach((i, s) => l.at(b + s / 2, marimba(c[i], 0.7), s % 2 ? 0.2 : 0.3));
      l.at(b, pluck(bass[k], 1.2, { damp: 0.992, bright: 0.12, body: 0.5 }), 0.42).at(b + 2.5, pluck(bass[k], 0.7, { damp: 0.99, bright: 0.1, body: 0.5 }), 0.3);
      l.at(b + 3, clap(0.25, 20 + b), 0.35);
      if (r) l.at(b + 1.5, marimba(hz(c[3]) * 2, 0.6), 0.13).at(b + 3.5, marimba(hz(c[2]) * 2, 0.6), 0.1);
    });
    l.pattern('x.o.x.o.'.repeat(8), 0.5, (_, i) => shaker(1, 40 + (i % 5)), 0.09);
    l.pattern('x.....o.'.repeat(8), 0.5, () => kick(0.7, 52), 0.28);
    l.buf = reverb(l.buf, { loop: true, wet: 0.22, decay: 0.7 });
    return l.add(filter(loopNoise(l.seconds, { seed: 4, color: 'brown' }), 'lp', 700, 0.7, true), 0.02).buf;
  },
  tap: () => ({ buf: marimba('G5', 0.16), peak: -8 }),
  open: () => reverb(mix(0.7, [[filter(noise(0.6, { a: 0.35, d: 0.1, s: 0.4, r: 0.15 }), 'bp', (t) => 300 + t * 4200, 1.1), 0, 0.5], [marimba('C5', 0.4), 0.3, 0.6], [marimba('G5', 0.4), 0.38, 0.6], [marimba('C6', 0.4), 0.46, 0.6]]), { wet: 0.25 }),
  close: () => mix(0.5, [[filter(noise(0.42, { a: 0.05, d: 0.2, s: 0.3, r: 0.15 }), 'bp', (t) => 3200 - t * 6000, 1.1), 0, 0.5], [marimba('G4', 0.3), 0.18, 0.6], [marimba('C4', 0.3), 0.28, 0.7]]),
  reveal: () => reverb(mix(0.9, ['C5', 'E5', 'G5', 'B5', 'E6'].map((n, i) => [marimba(n, 0.6), i * 0.06, 0.6])), { wet: 0.3 }),
  tick: () => ({ buf: wood(1100), peak: -9 }),
  good: () => mix(0.45, [[marimba('E5', 0.3), 0, 0.7], [marimba('A5', 0.4), 0.09, 0.8]]),
  error: () => mix(0.4, [[marimba('Eb4', 0.25), 0, 0.8], [marimba('D4', 0.3), 0.12, 0.8]]),
  victory: () => reverb(mix(1.4, [['C5', 0], ['E5', 0.12], ['G5', 0.24], ['C6', 0.4], ['E6', 0.4], ['G5', 0.4]].map(([n, t]) => [marimba(n, 0.9), t, 0.6])), { wet: 0.3 }),
};
