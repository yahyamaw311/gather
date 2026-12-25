import { Loop, filter, fm, gain, hat, kick, loopNoise, mix, noise, pluck, reverb, tone, wood } from '../dsp.mjs';
const vibes = (n, d = 1.4) => fm(n, d, { ratio: 4, index: 0.8, idxDecay: 0.08, decay: d * 0.5, trem: 5.2 });
const bass = (n, d = 0.6) => pluck(n, d, { damp: 0.9945, bright: 0.18, body: 0.7 });
const key = (seed = 1) => mix(0.12, [[filter(noise(0.03, { seed, a: 0.0005, d: 0.02, s: 0, r: 0.005 }), 'bp', 2700, 1.2), 0, 1], [fm(420, 0.07, { ratio: 2.3, index: 2, idxDecay: 0.008, decay: 0.018 }), 0, 0.8], [filter(noise(0.03, { seed: seed + 1, a: 0.0005, d: 0.015, s: 0, r: 0.005 }), 'bp', 1500, 1), 0.055, 0.45]]);
const brush = (seed) => filter(noise(0.2, { seed, a: 0.05, d: 0.1, s: 0.1, r: 0.04 }), 'bp', 3200, 0.7);
export default {
  ambience: () => {
    const l = new Loop(116, 32);
    const walk = 'E2 G2 A2 B2 | D3 B2 A2 G2 | A2 C3 D3 E3 | G3 E3 D3 C3 | F#2 A2 C3 E3 | B1 D#2 F#2 A2 | E2 B2 G2 E2 | D2 F#2 A2 D#3'.replace(/\|/g, '').split(/\s+/);
    walk.forEach((n, i) => l.at(i, bass(n), 0.5));
    const sw = 2 / 3;
    [[1 + sw, ['G4', 'B4', 'D5']], [4, ['F#4', 'B4', 'D5']], [9 + sw, ['G4', 'C5', 'E5']], [12, ['G4', 'B4', 'E5']], [17 + sw, ['E4', 'A4', 'C5']], [20, ['D#4', 'A4', 'B4']], [25 + sw, ['G4', 'B4', 'F#5']], [28, ['F#4', 'A4', 'C5']]].forEach(([b, c]) => c.forEach((n) => l.at(b, vibes(n), 0.1)));
    [[6, 'B4'], [6 + sw, 'A4'], [7 + sw, 'G4'], [14, 'E5'], [14 + sw, 'D5'], [15 + sw, 'B4'], [22 + sw, 'F#5'], [23 + sw, 'D#5'], [30, 'B4'], [31, 'C5']].forEach(([b, n]) => l.at(b, vibes(n, 1), 0.15));
    for (let b = 0; b < 32; b++) {
      l.at(b, brush(70 + (b % 6)), b % 2 ? 0.1 : 0.055);
      if (b % 2) l.at(b + sw, hat(1, 0.04, 80 + b), 0.03);
      l.at(b, hat(1, 0.06, 90 + (b % 4)), 0.03);
    }
    l.pattern('x.......x.....o.'.repeat(2), 1, () => kick(0.7, 50), 0.22);
    l.buf = reverb(l.buf, { loop: true, wet: 0.2, size: 0.9 });
    return l.add(filter(loopNoise(l.seconds, { seed: 33 }), 'bp', 1800, 0.4, true), 0.005).buf;
  },
  tap: () => ({ buf: key(3), peak: -8 }),
  key2: () => ({ buf: key(14), peak: -10 }),
  stamp: () => mix(0.35, [[kick(1, 70), 0, 0.9], [filter(noise(0.09, { a: 0.0005, d: 0.06, s: 0, r: 0.02 }), 'lp', 1400), 0, 1.4], [wood(240, 1), 0.004, 0.7]]),
  paper: () => ({ buf: filter(noise(0.38, { a: 0.08, d: 0.15, s: 0.35, r: 0.12 }), 'bp', (t) => 2500 + 2600 * Math.sin(t * 9), 0.8), peak: -9 }),
  reveal: () => reverb(mix(1.4, [[filter(noise(0.22, { a: 0.03, d: 0.1, s: 0.2, r: 0.06 }), 'bp', 3000, 0.8), 0, 0.5], [wood(300, 1), 0.2, 0.7], [vibes('E4', 1.2), 0.24, 0.5], [vibes('G4', 1.2), 0.24, 0.4], [vibes('B4', 1.2), 0.24, 0.4], [vibes('F#5', 1.2), 0.3, 0.45]]), { wet: 0.3 }),
  tick: () => ({ buf: mix(0.07, [[tone(1900, 0.018, { a: 0.001, d: 0.012, s: 0, r: 0.003 }), 0, 0.5], [filter(noise(0.015, { a: 0.0005, d: 0.01, s: 0, r: 0.002 }), 'hp', 3000), 0, 1]]), peak: -9 }),
  bell: () => reverb(fm(2100, 1.2, { ratio: 2.4, index: 1.6, idxDecay: 0.1, decay: 0.45 }), { wet: 0.2 }),
  good: () => mix(0.9, [[key(4), 0, 0.5], [key(5), 0.09, 0.5], [fm(2100, 0.7, { ratio: 2.4, index: 1.6, idxDecay: 0.1, decay: 0.3 }), 0.2, 0.8]]),
  error: () => reverb(mix(0.8, [[bass('E2', 0.7), 0, 0.8], [bass('Bb1', 0.7), 0.16, 0.9], [filter(noise(0.1, { a: 0.001, d: 0.07, s: 0, r: 0.02 }), 'lp', 900), 0, 0.8]]), { wet: 0.2 }),
  shred: () => ({ buf: gain(filter(noise(0.9, { a: 0.03, d: 0.1, s: 0.8, r: 0.12 }), 'bp', 2100, 0.8), (t) => 0.55 + 0.45 * Math.sign(Math.sin(t * 230))), peak: -8 }),
  victory: () => reverb(mix(2.2, [...[['E2', 0], ['G2', 0.22], ['A2', 0.44], ['B2', 0.66]].map(([n, t]) => [bass(n, 0.7), t, 0.8]), ...['E4', 'G4', 'B4', 'D5', 'F#5'].map((n) => [vibes(n, 1.6), 0.9, 0.35]), [bass('E2', 1.2), 0.9, 0.9], [kick(1, 55), 0.9, 0.6], [hat(1, 0.3), 0.9, 0.2]]), { wet: 0.3 }),
};
