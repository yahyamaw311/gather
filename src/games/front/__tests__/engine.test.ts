import { seeded } from '@/core/random';
import { packSession, unpackSession } from '@/core/session/session';
import { makePlayers } from '@/testing/players';
import { CATEGORIES, WORDS, wordsIn } from '../content/words';
import { createGame, currentWord, DEFAULT_OPTIONS, engine, found, guesser, ranking, reduce, round, type Action, type State } from '../logic/engine';
import { angleOf, calibrate, gravity, LOCK_MS, lowSide, ready, startCalibration, step, type Tilt, type Vec } from '../logic/tilt';

const run = (s: State, ...a: Action[]) => a.reduce(reduce, s);
const five = ['a', 'b', 'c', 'd', 'e'];

describe('partie', () => {
  test('un tour complet : trouvé, passé, mot en cours à la fin du temps', () => {
    let s = run(createGame(makePlayers(2), { ...DEFAULT_OPTIONS, seconds: 3 }), { t: 'go', words: five });
    expect(currentWord(s)).toBeNull();
    s = run(s, { t: 'partez' }, { t: 'carte', result: 'trouve' }, { t: 'carte', result: 'passe' }, { t: 'tick' }, { t: 'tick' });
    expect(currentWord(s)).toBe('c');
    s = reduce(s, { t: 'tick' });
    expect(s.phase).toBe('bilan');
    expect(s.cards).toEqual([{ word: 'a', result: 'trouve' }, { word: 'b', result: 'passe' }, { word: 'c', result: null }]);
    // Une inclinaison tardive ne compte plus.
    expect(reduce(s, { t: 'carte', result: 'trouve' })).toBe(s);
    s = run(s, { t: 'corrige', i: 2 }, { t: 'corrige', i: 0 });
    expect(found(s)).toBe(1);
    s = reduce(s, { t: 'suite' });
    expect(s).toMatchObject({ phase: 'pret', turn: 1, scores: { j1: 1, j2: 0 } });
  });

  test.each([[2, 1], [2, 3], [5, 2], [16, 1]])('%i joueurs, %i manche(s) : chacun passe autant de fois', (n, rounds) => {
    let s = createGame(makePlayers(n), { ...DEFAULT_OPTIONS, rounds });
    const count: Record<string, number> = {};
    while (s.phase !== 'fin') {
      const id = guesser(s).id;
      count[id] = (count[id] ?? 0) + 1;
      expect(round(s)).toBe(count[id]);
      s = run(s, { t: 'go', words: five }, { t: 'partez' });
      expect(unpackSession(engine, JSON.parse(JSON.stringify(packSession(1, s))))).toEqual(s);
      s = run(s, ...five.map((): Action => ({ t: 'carte', result: 'trouve' })), { t: 'suite' });
    }
    expect(Object.values(count)).toEqual(Array.from({ length: n }, () => rounds));
    expect(ranking(s).every((r) => r.rank === 1 && r.score === rounds * 5)).toBe(true);
    expect(engine.isFinished(s)).toBe(true);
  });

  test('après une interruption, le mot visible est remplacé sans être compté', () => {
    const s = run(createGame(makePlayers(2), DEFAULT_OPTIONS), { t: 'go', words: five }, { t: 'partez' }, { t: 'cache' });
    expect(currentWord(s)).toBe('b');
    expect(s.cards).toEqual([]);
  });
});

/** Gravité pour un téléphone en paysage incliné de `deg` (positif : écran vers le sol). */
const at = (deg: number, side: 1 | -1 = 1): Vec => ({ x: side * Math.cos((deg * Math.PI) / 180), y: 0, z: Math.sin((deg * Math.PI) / 180) });
const calibrated = (deg: number, side: 1 | -1 = 1): Tilt => {
  let c = startCalibration();
  for (let i = 0; i < 30; i++) c = calibrate(c, at(deg, side));
  return ready(c);
};
/** Rejoue une suite d'angles, une mesure toutes les 50 ms. */
function play(t: Tilt, angles: number[], side: 1 | -1 = 1, start = 0) {
  const events: string[] = [];
  let now = start;
  for (const a of angles) {
    const r = step(t, at(a, side), now);
    t = r.tilt;
    now += 50;
    if (r.event) events.push(r.event);
  }
  return { t, events, now };
}
const hold = (a: number, n: number) => Array.from({ length: n }, () => a);

describe('inclinaison', () => {
  test('iOS et Android donnent le même angle pour la même position', () => {
    // Écran vers le sol : iOS mesure z = +1, Android z = -1.
    const down = { x: 0.2, y: 0, z: 0.98 };
    expect(gravity(down, 'ios')).toEqual(gravity({ x: -0.2, y: -0, z: -0.98 }, 'android'));
    expect(angleOf(gravity(down, 'ios'), 1)!).toBeGreaterThan(70);
  });

  test.each([1, -1] as const)('vers le bas = trouvé, vers le haut = passé, quel que soit le sens de la prise (%i)', (side) => {
    const t = calibrated(0, side);
    const r = play(t, [...hold(0, 5), 20, 45, 60, ...hold(60, 10), 30, ...hold(0, 14), -20, -45, -60, ...hold(-60, 6), ...hold(0, 10)], side);
    expect(r.events).toEqual(['trouve', 'passe']);
  });

  test('un geste maintenu ou tremblant ne compte qu’une fois', () => {
    const shaky = Array.from({ length: 60 }, (_, i) => 45 + (i % 2 ? 14 : -14));
    expect(play(calibrated(0), [...hold(0, 4), ...shaky]).events).toEqual(['trouve']);
  });

  test('un aller-retour très rapide respecte le délai minimal', () => {
    const quick = [...hold(0, 4), 60, 60, 0, 0, 60, 60];
    expect(play(calibrated(0), quick).events).toEqual(['trouve']);
    expect(LOCK_MS).toBeGreaterThanOrEqual(600);
  });

  test('le retour après « trouvé » ne déclenche pas « passé », même s’il dépasse un peu', () => {
    expect(play(calibrated(0), [...hold(0, 4), 50, 65, 65, 30, 0, -15, -22, -10, 0, 0, 0]).events).toEqual(['trouve']);
  });

  test('la calibration décale les seuils', () => {
    expect(play(calibrated(20), [...hold(20, 4), ...hold(45, 6)]).events).toEqual([]);
    expect(play(calibrated(20), [...hold(20, 4), ...hold(62, 6)]).events).toEqual(['trouve']);
    // À plat pendant le décompte : on revient à un repos plausible.
    expect(Math.abs(calibrated(85).neutral)).toBeLessThanOrEqual(30);
  });

  test('mal placé au départ, rien ne part avant un passage par la position de repos', () => {
    expect(play(calibrated(0), hold(70, 20)).events).toEqual([]);
  });

  test('secousses et tenue en portrait ignorées', () => {
    expect(angleOf({ x: 2, y: 1, z: 1 }, 1)).toBeNull();
    expect(angleOf({ x: 0.05, y: -1, z: 0.1 }, 1)).toBeNull();
    expect(lowSide({ x: 0.1, y: -1, z: 0 })).toBe(0);
    expect(lowSide({ x: -0.9, y: 0, z: 0 })).toBe(-1);
  });

  test('20 gestes réalistes et bruités donnent 20 réponses dans le bon ordre', () => {
    const rng = seeded(7);
    let t = calibrated(5);
    let now = 0;
    const want: string[] = [];
    const got: string[] = [];
    for (let i = 0; i < 20; i++) {
      const dir = rng() < 0.6 ? 1 : -1;
      want.push(dir > 0 ? 'trouve' : 'passe');
      const path = [...hold(5, 8), 5 + dir * 20, 5 + dir * 45, 5 + dir * 60, 5 + dir * 60, 5 + dir * 35, 5 + dir * 10, ...hold(5, 6)].map((a) => a + (rng() - 0.5) * 8);
      const r = play(t, path, 1, now);
      t = r.t;
      now = r.now;
      got.push(...r.events);
    }
    expect(got).toEqual(want);
  });
});

test('contenu : au moins 500 mots, 10 catégories, aucun doublon', () => {
  expect(CATEGORIES).toHaveLength(10);
  expect(WORDS.length).toBeGreaterThanOrEqual(500);
  const texts = WORDS.map((w) => w.text.toLocaleLowerCase('fr'));
  expect(texts.filter((w, i) => texts.indexOf(w) !== i)).toEqual([]);
  for (const c of CATEGORIES) expect(wordsIn([c]).length).toBeGreaterThanOrEqual(50);
  for (const w of WORDS) expect(w.text.length).toBeGreaterThan(1);
});
