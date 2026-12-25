import { drawNext } from '@/core/cards/custom';
import { LEVELS } from '@/core/cards/levels';
import { pick, seeded } from '@/core/random';
import { packSession, unpackSession } from '@/core/session/session';
import { fold } from '@/hub/filter';
import { makePlayers } from '@/testing/players';
import { CARDS, poolFor } from '../content/cards';
import { badges, createGame, DEFAULT_OPTIONS, drawPerson, engine, hour, night, personalize, reduce, secondsIn, type Action, type State } from '../logic/engine';
import { AIR, angleAt, duration, flick, launch, MAX_SPEED, MIN_SPEED, pointed, restAngle, seatAngle, TABLE } from '../logic/spin';

const run = (s: State, ...a: Action[]) => a.reduce(reduce, s);
const card = (id: string) => ({ id, text: id });

describe('bouteille', () => {
  test('la formule suit les lois du frottement et s’arrête en douceur', () => {
    for (const speed of [6, 12, 20, 34, -15]) {
      // Intégration pas à pas, pour comparer avec la solution exacte.
      let w = Math.abs(speed);
      let a = 0;
      let t = 0;
      const dt = 0.0005;
      while (w > 0) { a += w * dt; w -= (AIR * w + TABLE) * dt; t += dt; }
      expect(duration(speed)).toBeCloseTo(t, 1);
      expect(Math.abs(restAngle({ from: 0, speed }))).toBeCloseTo(a, 1);
      const end = duration(speed);
      const lastStep = Math.abs(angleAt({ from: 0, speed }, end) - angleAt({ from: 0, speed }, end - 0.05));
      expect(lastStep).toBeLessThan(0.02);
      expect(angleAt({ from: 1, speed }, end + 9)).toBeCloseTo(restAngle({ from: 1, speed }), 6);
    }
    expect(duration(MIN_SPEED)).toBeGreaterThan(1);
    expect(duration(MAX_SPEED)).toBeLessThan(5);
    expect(restAngle({ from: 0, speed: MIN_SPEED * 0.9 })).toBeGreaterThan(Math.PI);
  });
  test('sens et force du doigt', () => {
    // À droite du centre, un geste vers le bas tourne dans le sens horaire.
    expect(flick(100, 0, 0, 1500)).toBeCloseTo(15);
    expect(flick(0, 100, 1500, 0)).toBeCloseTo(-15);
    expect(flick(1, 0, 0, 3000)).toBeLessThan(5);
    expect(launch(500, 0.5)).toBe(MAX_SPEED);
    expect(launch(-1, 0.5)).toBe(-MIN_SPEED);
  });
  test('la place désignée est la plus proche du goulot', () => {
    for (let n = 2; n <= 16; n++) for (let i = 0; i < n; i++) {
      const a = seatAngle(i, n);
      expect(pointed(a, n)).toBe(i);
      expect(pointed(a + 0.45 * (2 * Math.PI / n) + 20 * Math.PI, n)).toBe(i);
      expect(pointed(a - 0.45 * (2 * Math.PI / n) - 20 * Math.PI, n)).toBe(i);
    }
  });
  test('personne n’est favorisé', () => {
    const rng = seeded(4);
    const hits = Array(6).fill(0);
    let from = 0;
    for (let i = 0; i < 6000; i++) { from = restAngle({ from, speed: launch(14 + 10 * rng(), rng()) }); hits[pointed(from, 6)]++; }
    for (const h of hits) expect(Math.abs(h - 1000)).toBeLessThan(150);
  });
});

test('passer est possible au choix comme sur la carte, et une seule autre carte par tour', () => {
  const s = reduce(createGame(makePlayers(3), DEFAULT_OPTIONS), { t: 'designe', id: 'j2', angle: 7 });
  expect(reduce(s, { t: 'passe' })).toMatchObject({ phase: 'tirage', turn: 1, angle: 7, tally: { j2: { passe: 1 } } });
  const c = run(s, { t: 'pioche', kind: 'verite', card: card('x') }, { t: 'echange', card: card('y') });
  expect(c).toMatchObject({ swapped: true, card: { id: 'y', kind: 'verite' }, used: ['x', 'y'] });
  expect(reduce(c, { t: 'echange', card: card('z') })).toBe(c);
  expect(reduce(c, { t: 'fait' }).tally.j2).toEqual({ action: 0, verite: 1, passe: 0 });
  expect(reduce(s, { t: 'designe', id: 'j1', angle: 0 })).toBe(s);
  expect(reduce(createGame(makePlayers(2), DEFAULT_OPTIONS), { t: 'designe', id: 'inconnu', angle: 0 }).phase).toBe('tirage');
});

test('prénoms : élision et jamais soi-même', () => {
  const players = makePlayers(2);
  const [a, b] = players as [typeof players[0], typeof players[0]];
  a!.name = 'Alice'; b!.name = 'Bruno';
  expect(personalize(seeded(1), 'Le talent de {autre} et ce que {autre} aime', players, b!.id)).toBe('Le talent d’Alice et ce qu’Alice aime');
  expect(personalize(seeded(1), 'Le talent de {autre}, que {autre} cache à {autre}', players, a!.id)).toBe('Le talent de Bruno, que Bruno cache à Bruno');
  expect(secondsIn('Danse pendant 20 secondes.')).toBe(20);
  expect(secondsIn('Trouve un point commun en une minute.')).toBe(60);
  expect(secondsIn('Danse.')).toBeNull();
});

test.each([2, 3, 5, 9, 16])('soirées complètes à %i personnes', (n) => {
  for (let seed = 0; seed < 40; seed++) {
    const rng = seeded(seed * 7 + n);
    const level = LEVELS[seed % 3]!;
    let s = createGame(makePlayers(n), { ...DEFAULT_OPTIONS, level, turns: [12, 20, 32][seed % 3]! });
    let previous: string | null = null;
    let last = -1;
    while (s.phase !== 'fin') {
      expect(night(s)).toBeGreaterThan(last); last = night(s);
      const id = drawPerson(rng, s, previous);
      if (n > 2) expect(id).not.toBe(previous);
      previous = id;
      s = reduce(s, { t: 'designe', id, angle: rng() * 9 });
      if (rng() < 0.1) { s = reduce(s, { t: 'passe' }); continue; }
      const kind = pick(rng, ['action', 'verite'] as const);
      const draw = () => { const c = drawNext(rng, poolFor(kind, level), [], s.used, []); return { id: c.id, text: personalize(rng, c.text, s.players, id) }; };
      s = reduce(s, { t: 'pioche', kind, card: draw() });
      if (rng() < 0.3) s = reduce(s, { t: 'echange', card: draw() });
      expect(s.card!.text).not.toContain('{');
      expect(unpackSession(engine, JSON.parse(JSON.stringify(packSession(1, s))))).toEqual(s);
      s = reduce(s, { t: rng() < 0.8 ? 'fait' : 'passe' });
    }
    expect(new Set(s.used).size).toBe(s.used.length);
    expect(Object.values(s.tally).reduce((x, t) => x + t.action + t.verite + t.passe, 0)).toBe(s.options.turns);
    expect(hour(s)).toBe('minuit');
    expect(Object.keys(badges(s))).toHaveLength(n);
  }
});

test('contenu : au moins 150 actions et 150 vérités, sans doublon, niveaux distincts', () => {
  for (const kind of ['action', 'verite'] as const) {
    const cards = CARDS.filter((c) => c.kind === kind);
    expect(cards.length).toBeGreaterThanOrEqual(150);
    const texts = cards.map((c) => fold(c.text));
    expect(texts.filter((t, i) => texts.indexOf(t) !== i)).toEqual([]);
    for (const level of LEVELS) expect(poolFor(kind, level).length).toBeGreaterThanOrEqual(50);
  }
  expect(new Set(CARDS.map((c) => c.id)).size).toBe(CARDS.length);
  expect(poolFor('action', 'famille').every((c) => c.level === 'famille')).toBe(true);
  expect(poolFor('verite', 'amis').some((c) => c.level === 'audacieux')).toBe(false);
});
