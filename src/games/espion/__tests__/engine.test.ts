import { pick, sample, seeded, type Rng } from '@/core/random';
import { packSession, unpackSession } from '@/core/session/session';
import { makePlayers } from '@/testing/players';
import { FAMILIES, placeOf, PLACES } from '../content/places';
import { canAccuse, createGame, currentPlayer, DEFAULT_OPTIONS, engine, finalists, passes, POINTS, ranking, reduce, voters, type Action, type Options, type State } from '../logic/engine';

const make = (n: number, o: Partial<Options> = {}, seed = 1): State => createGame(makePlayers(n), { ...DEFAULT_OPTIONS, ...o }, PLACES[seed % PLACES.length]!, PLACES, seeded(seed));
const asking = (n: number, o: Partial<Options> = {}): State => {
  let s: State = { ...make(n, o), spy: 'j1' };
  s = { ...s, roles: Object.fromEntries(s.players.slice(1).map((p, i) => [p.id, placeOf(s.place).roles[i]!])) };
  while (s.phase === 'embarquement') s = reduce(s, { t: 'vu' });
  return s;
};
const run = (s: State, ...actions: Action[]) => actions.reduce(reduce, s);

test.each([4, 5, 6, 7, 8, 9, 10])('embarquement à %i joueurs : un espion, des rôles tous différents', (n) => {
  for (let seed = 0; seed < 100; seed++) {
    const s = make(n, { board: [12, 20, 30][seed % 3]! }, seed);
    expect(s.players.filter((p) => p.id === s.spy)).toHaveLength(1);
    expect(s.roles[s.spy]).toBeUndefined();
    expect(Object.keys(s.roles)).toHaveLength(n - 1);
    expect(new Set(Object.values(s.roles)).size).toBe(n - 1);
    expect(s.board).toHaveLength([12, 20, 30][seed % 3]!);
    expect(new Set(s.board).size).toBe(s.board.length);
    expect(s.board).toContain(s.place);
  }
});

test('chacun finit par être espion, et le vrai lieu occupe toutes les positions de la liste', () => {
  const games = Array.from({ length: 400 }, (_, i) => make(6, { board: 12 }, i));
  expect(new Set(games.map((s) => s.spy)).size).toBe(6);
  expect(new Set(games.map((s) => s.board.indexOf(s.place))).size).toBe(12);
});

test('accusation à la majorité : l’espion démasqué, puis dernière chance', () => {
  const s = run(asking(5), { t: 'accuser' }, { t: 'designe', accuser: 'j2', suspect: 'j1' }, { t: 'vote', agree: ['j3', 'j4'] });
  expect(passes(s)).toBe(true);
  const v = run(s, { t: 'suite' }, { t: 'suite' });
  expect(v.phase).toBe('devine');
  const miss = reduce(v, { t: 'devine', place: v.board.find((p) => p !== v.place)! });
  expect(miss).toMatchObject({ reason: 'demasque', winner: 'voyageurs' });
  expect(miss.scores).toEqual({ j1: 0, j2: 2, j3: 1, j4: 1, j5: 1 });
  const hit = reduce(v, { t: 'devine', place: v.place });
  expect(hit).toMatchObject({ reason: 'rattrape', winner: 'espion' });
  expect(hit.scores.j1).toBe(POINTS.rattrape);
});

test('sans dernière chance, l’espion démasqué perd tout de suite', () => {
  const s = run(asking(4, { lastChance: false }), { t: 'accuser' }, { t: 'designe', accuser: 'j2', suspect: 'j1' }, { t: 'vote', agree: ['j3', 'j4'] }, { t: 'suite' }, { t: 'suite' });
  expect(s).toMatchObject({ phase: 'bilan', reason: 'demasque' });
});

test('seuils : la majorité exige plus de la moitié, l’unanimité tout le monde sauf l’accusé', () => {
  const up = (n: number, majority: Options['majority'], agree: string[]) => passes(run(asking(n, { majority }), { t: 'accuser' }, { t: 'designe', accuser: 'j2', suspect: 'j3' }, { t: 'vote', agree }));
  expect(up(5, 'majorite', ['j1'])).toBe(false);
  expect(up(5, 'majorite', ['j1', 'j4'])).toBe(true);
  expect(up(5, 'unanime', ['j1', 'j4'])).toBe(false);
  expect(up(5, 'unanime', ['j1', 'j4', 'j5'])).toBe(true);
  // La voix de la personne accusée ne compte jamais.
  expect(up(5, 'majorite', ['j3'])).toBe(false);
});

test('accusation rejetée : le temps reprend et l’accusation est dépensée', () => {
  const s = run(asking(4), { t: 'tick' }, { t: 'accuser' }, { t: 'designe', accuser: 'j2', suspect: 'j3' }, { t: 'vote', agree: [] }, { t: 'suite' });
  expect(s).toMatchObject({ phase: 'questions', remaining: DEFAULT_OPTIONS.seconds - 1, suspect: null });
  expect(canAccuse(s)).toEqual(['j1', 'j3', 'j4']);
  const again = reduce(s, { t: 'accuser' });
  expect(reduce(again, { t: 'designe', accuser: 'j2', suspect: 'j1' })).toBe(again);
  expect(reduce(again, { t: 'designe', accuser: 'j3', suspect: 'j3' })).toBe(again);
  expect(reduce(again, { t: 'annule' }).used).toEqual(['j2']);
});

test('innocent condamné : l’espion marque 4 points', () => {
  const s = run(asking(4), { t: 'accuser' }, { t: 'designe', accuser: 'j2', suspect: 'j3' }, { t: 'vote', agree: ['j1', 'j4'] }, { t: 'suite' }, { t: 'suite' });
  expect(s).toMatchObject({ reason: 'innocent', winner: 'espion' });
  expect(s.gains).toEqual({ j1: 4, j2: 0, j3: 0, j4: 0 });
});

test('l’espion se dévoile : trouvé, raté, ou fausse déclaration', () => {
  const open = reduce(asking(4), { t: 'seDevoile' });
  expect(reduce(open, { t: 'annule' }).phase).toBe('questions');
  const spy = reduce(open, { t: 'jeSuis', id: 'j1' });
  expect(reduce(spy, { t: 'devine', place: spy.place })).toMatchObject({ reason: 'trouve', winner: 'espion', gains: { j1: 4 } });
  expect(reduce(spy, { t: 'devine', place: spy.board.find((p) => p !== spy.place)! })).toMatchObject({ reason: 'rate', winner: 'voyageurs', gains: { j1: 0, j2: 1, j3: 1, j4: 1 } });
  expect(reduce(open, { t: 'jeSuis', id: 'j2' })).toMatchObject({ reason: 'fausse', winner: 'espion' });
});

test('temps écoulé : vote final, égalité, second tour, puis fuite', () => {
  let s: State = { ...asking(5, { lastChance: false }), remaining: 1 };
  s = reduce(s, { t: 'tick' });
  expect(s.phase).toBe('final');
  const caught = run(s, { t: 'mainLevee', targets: ['j1'] }, { t: 'suite' });
  // Au vote final, personne n'a de bonus d'accusation.
  expect(caught.gains).toEqual({ j1: 0, j2: 1, j3: 1, j4: 1, j5: 1 });
  const tie = reduce(s, { t: 'mainLevee', targets: ['j3', 'j1'] });
  expect(finalists(tie)).toEqual(['j1', 'j3']);
  expect(reduce(tie, { t: 'mainLevee', targets: ['j2'] })).toBe(tie);
  expect(reduce(tie, { t: 'mainLevee', targets: ['j1', 'j3'] })).toMatchObject({ reason: 'fuite', gains: { j1: 2 } });
  expect(reduce(s, { t: 'mainLevee', targets: [] })).toMatchObject({ reason: 'fuite', winner: 'espion' });
});

test('les points s’additionnent entre voyages et le classement gère les ex aequo', () => {
  const one = run(asking(4), { t: 'seDevoile' }, { t: 'jeSuis', id: 'j2' });
  const two = createGame(one.players, one.options, PLACES[3]!, PLACES, seeded(9), one);
  expect(two).toMatchObject({ trip: 2, scores: one.scores });
  expect(ranking(one).map((r) => r.rank)).toEqual([1, 2, 2, 2]);
  expect(engine.isFinished(reduce(one, { t: 'clore' }))).toBe(true);
});

function act(s: State, rng: Rng): Action {
  const all = s.players.map((p) => p.id);
  switch (s.phase) {
    case 'embarquement': return { t: 'vu' };
    case 'questions': return rng() < 0.03 && canAccuse(s).length ? { t: 'accuser' } : rng() < 0.005 ? { t: 'seDevoile' } : { t: 'tick' };
    case 'accuse': { const accuser = pick(rng, canAccuse(s)); return { t: 'designe', accuser, suspect: pick(rng, all.filter((x) => x !== accuser)) }; }
    case 'vote': return { t: 'vote', agree: voters(s).filter(() => rng() < 0.4) };
    case 'final': return { t: 'mainLevee', targets: sample(rng, finalists(s), pick(rng, [0, 1, 2])) };
    case 'devoile': return { t: 'jeSuis', id: pick(rng, all) };
    case 'devine': return { t: 'devine', place: rng() < 0.33 ? s.place : pick(rng, s.board) };
    default: return { t: 'suite' };
  }
}
test('1 000 voyages au hasard : toujours une fin, un camp gagnant et une reprise fidèle', () => {
  const reasons = new Set<string>();
  for (let seed = 0; seed < 1000; seed++) {
    const rng = seeded(seed);
    let s = make(4 + (seed % 7), { seconds: 60, lastChance: seed % 2 === 0, majority: seed % 3 ? 'majorite' : 'unanime' }, seed);
    let n = 0;
    while (s.phase !== 'bilan') {
      const next = reduce(s, act(s, rng));
      expect(next).not.toBe(s);
      if (seed % 100 === 0) expect(unpackSession(engine, JSON.parse(JSON.stringify(packSession(1, next))))).toEqual(next);
      s = next;
      if (++n > 500) throw new Error('sans fin');
    }
    reasons.add(s.reason!);
    expect(currentPlayer(s)).toBeNull();
    const spyWon = s.gains[s.spy]! > 0;
    expect(spyWon).toBe(s.winner === 'espion');
    expect(s.players.some((p) => p.id !== s.spy && s.gains[p.id]! > 0)).toBe(!spyWon);
  }
  expect(reasons.size).toBe(7);
});

test('contenu : au moins 40 lieux, 8 rôles distincts chacun, dix familles illustrées', () => {
  expect(PLACES.length).toBeGreaterThanOrEqual(40);
  expect(new Set(PLACES.map((p) => p.name)).size).toBe(PLACES.length);
  for (const p of PLACES) {
    expect(FAMILIES).toContain(p.family);
    expect(p.roles.length).toBeGreaterThanOrEqual(9);
    expect(new Set(p.roles).size).toBe(p.roles.length);
    for (const r of p.roles) expect(r.length).toBeGreaterThan(2);
  }
  for (const f of FAMILIES) expect(PLACES.filter((p) => p.family === f).length).toBeGreaterThanOrEqual(4);
});
