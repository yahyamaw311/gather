import { Loop, filter, fm, gain, kick, loopNoise, mix, noise, pluck, reverb, shaker, tone, wood } from '../dsp.mjs';
const pan = (n, d = 0.8) => mix(d, [[fm(n, d, { ratio: 2, index: 1.3, idxDecay: 0.09, decay: d * 0.4 }), 0, 1], [fm(n, d, { ratio: 3.01, index: 0.6, idxDecay: 0.05, decay: d * 0.2 }), 0, 0.35]]);
const uke = (n, d = 0.3, s = 1) => pluck(n, d, { damp: 0.991, bright: 0.5, seed: s });
const coco = (f = 480, g = 1) => gain(fm(f, 0.16, { ratio: 1.52, index: 1.8, idxDecay: 0.02, decay: 0.04 }), g);
export default {
  ambience: () => {
    const l = new Loop(100, 32);
    const prog = [['F4', 'A4', 'C5'], ['Bb3', 'D4', 'F4'], ['C4', 'E4', 'G4'], ['F4', 'A4', 'C5'], ['D4', 'F4', 'A4'], ['Bb3', 'D4', 'F4'], ['C4', 'E4', 'Bb4'], ['F4', 'A4', 'C5']];
    const roots = ['F2', 'Bb2', 'C3', 'F2', 'D3', 'Bb2', 'C3', 'F2'];
    prog.forEach((c, m) => {
      const b = m * 4;
      [0.5, 1.5, 1.75, 2.5, 3.5].forEach((t, k) => c.forEach((n, i) => l.at(b + t + i * 0.018, uke(n, 0.28, k + i), 0.17)));
      l.at(b, pluck(roots[m], 0.9, { damp: 0.993, bright: 0.12, body: 0.7 }), 0.4).at(b + 1.5, pluck(roots[m], 0.5, { damp: 0.99, bright: 0.12, body: 0.7 }), 0.3).at(b + 3, pluck(roots[m], 0.5, { damp: 0.99, bright: 0.12, body: 0.7 }), 0.3);
      l.at(b, kick(0.8, 55), 0.28).at(b + 2.5, kick(0.8, 55), 0.2).at(b + 1, coco(700), 0.09).at(b + 3, coco(620), 0.09).at(b + 3.5, coco(820), 0.06);
    });
    [[0, 'C5'], [0.75, 'A4'], [1.5, 'C5'], [2, 'F5'], [4, 'D5'], [4.75, 'Bb4'], [5.5, 'D5'], [6, 'F5'], [8, 'E5'], [8.75, 'G5'], [9.5, 'E5'], [10, 'C5'], [12, 'A5'], [13, 'F5'], [14, 'C5'], [16, 'A5'], [16.75, 'F5'], [17.5, 'D5'], [18, 'A4'], [20, 'Bb4'], [20.75, 'D5'], [21.5, 'F5'], [22, 'G5'], [24, 'G5'], [24.5, 'E5'], [25.5, 'C5'], [26, 'Bb4'], [28, 'A4'], [28.75, 'C5'], [29.5, 'F5']].forEach(([b, n]) => l.at(b, pan(n), 0.2));
    l.pattern('xoxoxoxo'.repeat(8), 0.5, (_, i) => shaker(1, 160 + (i % 7)), 0.06);
    l.buf = reverb(l.buf, { loop: true, wet: 0.22 });
    return l.add(gain(filter(loopNoise(l.seconds, { seed: 61 }), 'bp', 700, 0.5, true), (t) => 0.25 + 0.75 * Math.sin((Math.PI * 2 * t) / l.seconds) ** 2), 0.09).buf;
  },
  tap: () => ({ buf: coco(560), peak: -8 }),
  swipe: () => ({ buf: filter(noise(0.28, { a: 0.07, d: 0.08, s: 0.4, r: 0.1 }), 'bp', (t) => 1300 + 2600 * Math.sin(t * 11), 0.8), peak: -10 }),
  reveal: () => reverb(mix(1, ['F4', 'A4', 'C5', 'F5', 'A5', 'C6'].map((n, i) => [pan(n, 0.6), i * 0.05, 0.5])), { wet: 0.3 }),
  tick: () => ({ buf: wood(840, 1), peak: -9 }),
  good: () => reverb(mix(0.7, [[pan('C5', 0.5), 0, 0.6], [pan('F5', 0.6), 0.1, 0.7]]), { wet: 0.2 }),
  error: () => mix(0.6, [[coco(300), 0, 1], [coco(240), 0.13, 0.9], [tone(210, 0.3, { type: 'tri', to: 130, a: 0.004, d: 0.2, s: 0.2, r: 0.05 }), 0, 0.6]]),
  coconut: () => mix(0.5, [[tone(900, 0.24, { to: 380, a: 0.02, d: 0.1, s: 0.4, r: 0.05 }), 0, 0.3], [coco(260), 0.24, 1], [filter(noise(0.1, { a: 0.001, d: 0.07, s: 0, r: 0.02 }), 'lp', 900), 0.24, 0.8]]),
  victory: () => reverb(mix(2.2, [...[['C5', 0], ['F5', 0.15], ['A5', 0.3], ['C6', 0.45], ['A5', 0.75], ['C6', 0.9], ['F6', 1.05]].map(([n, t]) => [pan(n, 0.9), t, 0.5]), ...['F4', 'A4', 'C5'].flatMap((n, i) => [0.45, 0.75, 1.05].map((t) => [uke(n, 0.6, i + 2), t + i * 0.015, 0.3])), [kick(1, 55), 1.05, 0.6], [shaker(1), 0.45, 0.3], [shaker(1), 1.05, 0.4]]), { wet: 0.3 }),
};
