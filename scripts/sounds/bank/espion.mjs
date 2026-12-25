import { Loop, filter, fm, gain, hz, kick, loopNoise, mix, noise, pluck, reverb, shaker, tone, wood } from '../dsp.mjs';
const guitar = (n, d = 1.1, s = 1) => pluck(n, d, { damp: 0.9962, bright: 0.42, seed: s });
const reed = (n, d) => filter(tone(n, d, { type: 'saw', detune: 12, a: 0.12, d: 0.1, s: 0.8, r: 0.2 }), 'bp', 1100, 0.7);
const chime = (n, d = 1.5) => fm(n, d, { ratio: 2, index: 0.7, idxDecay: 0.3, decay: d * 0.4, attack: 0.006 });
const stampHit = () => mix(0.3, [[kick(1, 85), 0, 0.8], [filter(noise(0.07, { a: 0.0005, d: 0.05, s: 0, r: 0.015 }), 'lp', 2200), 0, 1.2]]);
export default {
  ambience: () => {
    const l = new Loop(104, 32);
    const prog = [['D3', 'A3', 'D4', 'F#4', 'A4'], ['C3', 'G3', 'C4', 'E4', 'G4'], ['G2', 'D3', 'G3', 'B3', 'D4'], ['A2', 'E3', 'A3', 'C#4', 'E4']];
    const pick = [0, 2, 3, 4, 1, 3, 2, 4];
    for (let r = 0; r < 2; r++) prog.forEach((c, k) => {
      const b = r * 16 + k * 4;
      pick.forEach((i, s) => l.at(b + s * 0.5, guitar(c[i], 1.1, 1 + s), s === 0 ? 0.42 : 0.26));
      c.slice(2).forEach((n) => l.at(b, reed(n, l.beat * 4.1), 0.045));
    });
    [[16, 'A5'], [17, 'F#5'], [17.5, 'G5'], [18, 'A5'], [20, 'G5'], [21, 'E5'], [22, 'C5'], [24, 'B4'], [25, 'D5'], [26, 'G5'], [28, 'E5'], [29, 'C#5'], [30, 'A4']].forEach(([b, n]) => l.at(b, guitar(n, 0.9, 5), 0.3));
    // Rythme de rail : ta-tam… ta-tam
    for (let b = 0; b < 32; b += 2) l.at(b, wood(210, 1), 0.22).at(b + 0.25, wood(180, 1), 0.17).at(b, kick(1, 58), 0.2);
    l.pattern('xoxo'.repeat(16), 0.5, (_, i) => shaker(1, 100 + (i % 6)), 0.07);
    l.buf = reverb(l.buf, { loop: true, wet: 0.2 });
    return l.add(filter(loopNoise(l.seconds, { seed: 41, color: 'brown' }), 'lp', 500, 0.7, true), 0.05).buf;
  },
  tap: () => ({ buf: mix(0.1, [[guitar('D5', 0.1), 0, 0.5], [filter(noise(0.025, { a: 0.001, d: 0.015, s: 0, r: 0.005 }), 'bp', 2000, 1), 0, 0.6]]), peak: -9 }),
  stamp: () => stampHit(),
  reveal: () => reverb(mix(1.2, [[filter(noise(0.25, { a: 0.05, d: 0.1, s: 0.3, r: 0.08 }), 'bp', 2600, 0.8), 0, 0.5], [stampHit(), 0.24, 1], [guitar('D4', 0.9), 0.28, 0.4], [guitar('A4', 0.9), 0.33, 0.4], [guitar('F#5', 0.9), 0.38, 0.4]]), { wet: 0.2 }),
  tick: () => ({ buf: wood(1500, 1), peak: -9 }),
  chime: () => reverb(mix(2.2, [[chime('G5'), 0, 0.7], [chime('E5'), 0.32, 0.7], [chime('C5', 1.6), 0.64, 0.8]]), { wet: 0.4, size: 1.6, tail: 0.8 }),
  plane: () => ({ buf: mix(1.2, [[filter(noise(1.1, { a: 0.5, d: 0.2, s: 0.7, r: 0.35 }), 'bp', (t) => 500 + 900 * Math.sin((Math.PI * t) / 1.1), 0.7), 0, 1], [filter(tone(92, 1.1, { type: 'saw', to: 74, detune: 14, a: 0.4, d: 0.2, s: 0.7, r: 0.4 }), 'lp', 700), 0, 0.5]]), peak: -9 }),
  good: () => reverb(mix(1, ['D5', 'F#5', 'A5'].map((n, i) => [chime(n, 0.8), i * 0.1, 0.6])), { wet: 0.3 }),
  error: () => mix(0.7, [[guitar('Bb3', 0.6), 0, 0.7], [guitar('E3', 0.6), 0.12, 0.9], [filter(tone(150, 0.3, { type: 'square', a: 0.01, d: 0.2, s: 0.2, r: 0.05 }), 'lp', 600), 0, 0.3]]),
  victory: () => reverb(mix(2.2, [...['D3', 'A3', 'D4', 'F#4', 'A4', 'D5'].map((n, i) => [guitar(n, 1.8, i + 2), i * 0.035, 0.45]), ...['A4', 'B4', 'D5', 'F#5', 'A5'].map((n, i) => [guitar(n, 0.9, i + 9), 0.5 + i * 0.13, 0.45]), ...['D4', 'F#4', 'A4'].map((n) => [reed(n, 1.6), 0.5, 0.14]), [chime('D6', 1.2), 1.15, 0.3]]), { wet: 0.3 }),
};
