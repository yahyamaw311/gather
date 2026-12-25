import { Loop, clap, drive, filter, fm, gain, hat, kick, mix, noise, pluck, reverb, snare, tone } from '../dsp.mjs';
const brass = (n, d = 0.3) => filter(tone(n, d, { type: 'saw', detune: 9, a: 0.018, d: 0.08, s: 0.75, r: 0.06 }), 'lp', (t) => 900 + 3000 * Math.min(1, t / 0.05) * Math.exp(-t * 3), 1.1);
const slap = (n, d = 0.28) => drive(pluck(n, d, { damp: 0.993, bright: 0.6, body: 0.5 }), 1.6);
const beep = (f, d) => tone(f, d, { type: 'square', a: 0.003, d: 0.05, s: 0.6, r: 0.04 });
const crash = (d = 1.2, g = 1) => gain(filter(noise(d, { seed: 77, a: 0.001, d: d * 0.8, s: 0, r: 0.1 }), 'hp', 4500), g);
export default {
  ambience: () => {
    const l = new Loop(124, 32);
    const riff = [[0, 'E2'], [0.75, 'E2'], [1.5, 'G2'], [2, 'A2'], [2.75, 'E2'], [3.25, 'D2'], [3.5, 'D#2']];
    for (let m = 0; m < 8; m++) {
      const up = m % 4 === 2 ? 1.3348 : 1;
      riff.forEach(([b, n]) => l.at(m * 4 + b, slap(up === 1 ? n : { E2: 'A2', G2: 'C3', A2: 'D3', D2: 'G2', 'D#2': 'G#2' }[n]), 0.42));
      l.pattern('x..x..x.x.x...o.', 0.25, () => kick(1, 52), 0.42, m * 4);
      l.at(m * 4 + 1, snare(1, 30 + m), 0.34).at(m * 4 + 3, snare(1, 31 + m), 0.34).at(m * 4 + 3, clap(1, m), 0.16);
      l.pattern('xoxoxoxoxoxoxoxx', 0.25, (_, i) => hat(1, 0.03, 90 + i), 0.05, m * 4);
      if (m % 2) [['G#4', 'B4', 'E5'], ['A4', 'C#5', 'E5']][m % 4 === 3 ? 0 : 1].forEach((n) => l.at(m * 4 + 0.5, brass(n, 0.14), 0.11).at(m * 4 + 1.25, brass(n, 0.14), 0.11).at(m * 4 + 2.5, brass(n, 0.42), 0.12));
      else ['B3', 'D4', 'G#4'].forEach((n) => l.pattern('.x.xx..x', 0.5, () => pluck(n, 0.12, { damp: 0.97, bright: 0.8 }), 0.09, m * 4));
    }
    return reverb(l.buf, { loop: true, wet: 0.12, size: 0.8 });
  },
  tap: () => ({ buf: mix(0.1, [[beep(880, 0.04), 0, 0.4], [beep(1320, 0.05), 0.03, 0.4]]), peak: -10 }),
  reveal: () => reverb(mix(0.9, [[crash(0.8), 0, 0.3], [kick(1, 50), 0, 0.8], ...['E4', 'G#4', 'B4', 'E5'].map((n) => [brass(n, 0.55), 0.02, 0.32])]), { wet: 0.2 }),
  tick: () => ({ buf: beep(1040, 0.07), peak: -9 }),
  count: () => ({ buf: mix(0.3, [[beep(660, 0.16), 0, 0.6], [kick(1, 60), 0, 0.7]]), peak: -5 }),
  go: () => reverb(mix(1, [...['E4', 'B4', 'E5', 'G#5'].map((n) => [brass(n, 0.8), 0, 0.3]), [crash(1), 0, 0.35], [kick(1, 50), 0, 0.8]]), { wet: 0.2 }),
  good: () => reverb(mix(0.9, [[fm('E6', 0.8, { ratio: 2, index: 1.5, idxDecay: 0.1, decay: 0.35 }), 0, 0.7], [fm('B6', 0.8, { ratio: 2, index: 1.2, idxDecay: 0.1, decay: 0.35 }), 0.08, 0.7], [clap(1), 0, 0.4]]), { wet: 0.15 }),
  error: () => mix(0.45, [[filter(noise(0.35, { a: 0.03, d: 0.1, s: 0.5, r: 0.15 }), 'bp', (t) => 3500 - t * 8500, 1), 0, 0.9], [tone(420, 0.35, { type: 'tri', to: 170, a: 0.01, d: 0.2, s: 0.5, r: 0.08 }), 0, 0.6]]),
  end: () => reverb(drive(mix(1.3, [[tone(233, 1.1, { type: 'saw', detune: 30, a: 0.01, d: 0.1, s: 0.9, r: 0.12 }), 0, 0.6], [tone(277, 1.1, { type: 'square', detune: 20, a: 0.01, d: 0.1, s: 0.9, r: 0.12 }), 0, 0.3]]), 2.2), { wet: 0.15 }),
  victory: () => reverb(mix(2.6, [...[[0, ['E4', 'G#4', 'B4'], 0.16], [0.2, ['E4', 'G#4', 'B4'], 0.16], [0.4, ['E4', 'G#4', 'B4'], 0.16], [0.6, ['A4', 'C#5', 'E5'], 0.36], [1, ['G#4', 'B4', 'E5'], 0.2], [1.24, ['B4', 'E5', 'G#5'], 1.1]].flatMap(([t, c, d]) => c.map((n) => [brass(n, d), t, 0.3])), [crash(1.4), 1.24, 0.4], [kick(1, 50), 1.24, 0.8], [snare(1), 0.6, 0.4], [snare(1), 1, 0.4]]), { wet: 0.25 }),
};
