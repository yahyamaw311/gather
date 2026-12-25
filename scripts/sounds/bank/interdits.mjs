import { Loop, clap, drive, filter, fm, gain, hat, kick, mix, noise, pluck, reverb, snare, tone, wood } from '../dsp.mjs';
const twang = (n, d = 0.5, s = 1) => gain(drive(pluck(n, d, { damp: 0.9965, bright: 0.85, seed: s }), 1.8), (t) => 0.78 + 0.22 * Math.cos(t * 44));
const pop = (f = 520, g = 1) => gain(tone(f, 0.09, { to: f * 2.6, curve: 0.6, a: 0.002, d: 0.07, s: 0, r: 0.01 }), g);
export default {
  ambience: () => {
    const l = new Loop(152, 32);
    const bars = ['A', 'A', 'D', 'A', 'E', 'D', 'A', 'E'];
    const N = { A: ['A2', 'C#3', 'E3', 'F#3', 'A4', 'C#5', 'E5'], D: ['D3', 'F#3', 'A3', 'B3', 'A4', 'D5', 'F#5'], E: ['E2', 'G#2', 'B2', 'C#3', 'G#4', 'B4', 'E5'] };
    bars.forEach((c, m) => {
      const n = N[c], b = m * 4;
      [0, 0, 1, 1, 2, 2, 3, 2].forEach((i, s) => l.at(b + s * 0.5, pluck(n[i], 0.3, { damp: 0.992, bright: 0.25, body: 0.5 }), 0.38));
      [0.5, 1.5, 2.5, 3.5].forEach((t, s) => n.slice(4).forEach((x) => l.at(b + t, twang(x, 0.13, s + 2), 0.075)));
      l.at(b, kick(1, 55), 0.4).at(b + 2, kick(1, 55), 0.4).at(b + 2.5, kick(1, 55), 0.26);
      l.at(b + 1, snare(1, 40 + m), 0.36).at(b + 3, snare(1, 41 + m), 0.36);
      if (m % 4 === 3) l.at(b + 3.5, snare(1, 47), 0.24).at(b + 3.75, snare(1, 48), 0.28);
      l.pattern('xxxxxxxx', 0.5, (_, i) => hat(1, 0.05, 120 + i), 0.06, b);
    });
    [[1, 'E5'], [1.5, 'F#5'], [2, 'A5'], [3, 'F#5'], [5, 'E5'], [6, 'C#5'], [9, 'D5'], [9.5, 'F#5'], [10, 'A5'], [13, 'E5'], [14, 'C#5'], [17, 'B4'], [18, 'E5'], [19, 'G#5'], [21, 'F#5'], [22, 'D5'], [25, 'C#5'], [25.5, 'E5'], [26, 'A5'], [29, 'G#5'], [30, 'B5']].forEach(([b, n]) => l.at(b, twang(n, 0.6, 6), 0.2));
    return reverb(l.buf, { loop: true, wet: 0.26, size: 0.7, decay: 0.8 });
  },
  tap: () => ({ buf: pop(480), peak: -9 }),
  reveal: () => reverb(mix(0.7, [[kick(1, 60), 0, 0.9], [clap(1), 0, 0.7], ...['A4', 'C#5', 'E5'].map((n) => [twang(n, 0.5), 0, 0.4])]), { wet: 0.25, size: 0.7 }),
  swish: () => ({ buf: filter(noise(0.3, { a: 0.08, d: 0.08, s: 0.4, r: 0.12 }), 'bp', (t) => 700 + t * 11000, 1.2), peak: -8 }),
  tick: () => ({ buf: wood(760, 1), peak: -8 }),
  good: () => mix(0.4, [[pop(420), 0, 0.8], [pop(640), 0.08, 0.8], [twang('A5', 0.3), 0.14, 0.6]]),
  error: () => mix(0.35, [[tone(300, 0.3, { type: 'tri', to: 120, a: 0.004, d: 0.2, s: 0.3, r: 0.05 }), 0, 0.9], [filter(noise(0.1, { a: 0.001, d: 0.07, s: 0, r: 0.02 }), 'lp', 900), 0, 0.7]]),
  buzzer: () => drive(mix(0.75, [[tone(118, 0.7, { type: 'square', detune: 22, a: 0.002, d: 0.05, s: 0.95, r: 0.05 }), 0, 0.7], [tone(236, 0.7, { type: 'saw', detune: 35, a: 0.002, d: 0.05, s: 0.9, r: 0.05 }), 0, 0.4], [filter(noise(0.7, { a: 0.002, d: 0.05, s: 0.5, r: 0.05 }), 'bp', 2400, 1), 0, 0.3]]), 2.8),
  end: () => reverb(mix(1.2, [0, 0.14, 0.28, 0.42, 0.56, 0.7].map((t) => [fm(1750, 0.16, { ratio: 1.6, index: 2, idxDecay: 0.05, decay: 0.09 }), t, 0.7])), { wet: 0.2, size: 0.7 }),
  victory: () => reverb(mix(2, [...['A3', 'C#4', 'E4', 'A4'].map((n) => [twang(n, 0.35, 3), 0, 0.35]), ...['D4', 'F#4', 'A4', 'D5'].map((n) => [twang(n, 0.35, 4), 0.3, 0.35]), ...['A3', 'E4', 'A4', 'C#5', 'E5', 'A5'].map((n) => [twang(n, 1.4, 5), 0.6, 0.35]), [snare(1), 0, 0.5], [snare(1), 0.3, 0.5], [kick(1, 50), 0.6, 0.8], [clap(1), 0.6, 0.6], [clap(1, 14), 0.9, 0.5]]), { wet: 0.3, size: 0.7 }),
};
