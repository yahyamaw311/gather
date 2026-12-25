import { Loop, SR, filter, fm, gain, kick, loopNoise, mix, mixInto, noise, pluck, reverb, rng, tone, wood } from '../dsp.mjs';
const pizz = (n, d = 0.4, s = 1) => pluck(n, d, { damp: 0.986, bright: 0.38, seed: s, body: 0.25 });
const clar = (n, d) => filter(tone(n, d, { type: 'square', a: 0.03, d: 0.08, s: 0.8, r: 0.07, vib: 0.005 }), 'lp', 1500, 0.8);
const knock = (g = 1) => gain(mix(0.4, [[kick(1, 95), 0, 0.9], [wood(230, 1), 0, 1], [filter(noise(0.08, { a: 0.0005, d: 0.05, s: 0, r: 0.02 }), 'lp', 1100), 0, 1]]), g);
export const applause = (d, seed = 5, density = 190) => {
  const out = new Float32Array(Math.round(d * SR)), r = rng(seed);
  const claps = Array.from({ length: 14 }, (_, i) => filter(noise(0.05, { seed: 200 + i, a: 0.0005, d: 0.03, s: 0, r: 0.01 }), 'bp', 900 + r() * 1500, 1.1));
  for (let i = 0; i < d * density; i++) {
    const t = r() * (d - 0.06), rise = Math.min(1, t / 0.35) * Math.min(1, (d - t) / (d * 0.45));
    mixInto(out, claps[Math.floor(r() * claps.length)], t, (0.25 + r() * 0.75) * rise);
  }
  return out;
};
export default {
  ambience: () => {
    const l = new Loop(138, 48);
    const ch = [['G2', 'B3', 'D4'], ['G2', 'B3', 'D4'], ['D2', 'C4', 'F#4'], ['D2', 'C4', 'F#4'], ['E2', 'B3', 'G4'], ['A2', 'C4', 'E4'], ['D2', 'A3', 'C4'], ['G2', 'B3', 'D4'], ['C3', 'E4', 'G4'], ['C3', 'Eb4', 'G4'], ['G2', 'B3', 'D4'], ['E2', 'G#3', 'D4'], ['A2', 'C4', 'E4'], ['D2', 'C4', 'F#4'], ['G2', 'B3', 'D4'], ['D2', 'A3', 'F#4']];
    ch.forEach(([b, x, y], m) => {
      l.at(m * 3, pizz(b, 0.7), 0.5);
      [1, 2].forEach((o) => l.at(m * 3 + o, pizz(x, 0.3, o), 0.2).at(m * 3 + o, pizz(y, 0.3, o + 3), 0.2));
    });
    const mel = 'B4 - D5 | G5 - - | F#5 - E5 | D5 - - | E5 - G5 | C5 - E5 | A4 - B4 | G4 - - | G5 - E5 | Eb5 - D5 | B4 - G4 | B4 - G#4 | C5 - B4 | A4 F#4 A4 | G4 - - | - - -'.replace(/\|/g, '').split(/\s+/);
    mel.forEach((n, i) => {
      if (n === '-') return;
      let d = 1;
      while (mel[i + d] === '-' && d < 3) d++;
      l.at(i, clar(n, l.beat * d * 0.92), 0.1);
    });
    l.pattern('x..o..'.repeat(8), 1, () => wood(1250, 1), 0.05);
    l.buf = reverb(l.buf, { loop: true, wet: 0.32, size: 1.4 });
    // Murmure de salle
    return l.add(gain(filter(loopNoise(l.seconds, { seed: 51 }), 'bp', 480, 0.9, true), (t) => 0.7 + 0.3 * Math.sin((Math.PI * 6 * t) / l.seconds)), 0.045).buf;
  },
  tap: () => ({ buf: wood(620, 1), peak: -8 }),
  knock: () => reverb(knock(), { wet: 0.35, size: 1.5, tail: 0.5 }),
  threeKnocks: () => reverb(mix(2.2, [[knock(), 0, 1], [knock(), 0.62, 1], [knock(), 1.24, 1.1]]), { wet: 0.35, size: 1.5, tail: 0.6 }),
  curtain: () => ({ buf: filter(noise(0.85, { a: 0.25, d: 0.2, s: 0.6, r: 0.35 }), 'bp', (t) => 700 + 900 * Math.sin((Math.PI * t) / 0.85), 0.6), peak: -10 }),
  reveal: () => reverb(mix(1.1, [...['G4', 'B4', 'D5', 'G5'].map((n, i) => [pizz(n, 0.5, i), i * 0.07, 0.6]), [fm('G6', 0.8, { ratio: 3, index: 1, idxDecay: 0.1, decay: 0.35 }), 0.3, 0.35]]), { wet: 0.35, size: 1.3 }),
  tick: () => ({ buf: wood(1000, 1), peak: -9 }),
  good: () => reverb(mix(0.7, [[fm('D6', 0.6, { ratio: 3, index: 1, idxDecay: 0.08, decay: 0.25 }), 0, 0.7], [fm('G6', 0.6, { ratio: 3, index: 1, idxDecay: 0.08, decay: 0.28 }), 0.09, 0.7]]), { wet: 0.25 }),
  error: () => reverb(mix(0.8, [[clar('Eb4', 0.2), 0, 0.5], [clar('D4', 0.2), 0.2, 0.5], [clar('C#4', 0.38), 0.4, 0.5]]), { wet: 0.25 }),
  gong: () => reverb(mix(2, [[fm(98, 2, { ratio: 1.43, index: 5, idxDecay: 0.9, decay: 0.8, attack: 0.01 }), 0, 1], [fm(147, 2, { ratio: 2.1, index: 3, idxDecay: 0.7, decay: 0.7 }), 0, 0.5]]), { wet: 0.4, size: 1.8, tail: 0.8 }),
  applause: () => ({ buf: reverb(applause(2.4), { wet: 0.3, size: 1.5 }), peak: -5 }),
  victory: () => reverb(mix(3.6, [[applause(3.6, 8, 240), 0, 0.8], ...[['D4', 0], ['G4', 0.16], ['B4', 0.32], ['D5', 0.48], ['G5', 0.72]].flatMap(([n, t]) => [[clar(n, t === 0.72 ? 1.1 : 0.15), t, 0.35], [pizz(n, 0.5), t, 0.5]]), [kick(1, 60), 0.72, 0.6]]), { wet: 0.3, size: 1.4 }),
};
