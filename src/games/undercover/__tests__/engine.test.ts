import { sameWord } from '@/core/guess';
import { pick, sample, seeded, type Rng } from '@/core/random';
import { packSession, unpackSession } from '@/core/session/session';
import { makePlayers } from '@/testing/players';
import { pairId, PAIRS } from '../content/pairs';
import {
  alive, blankAllowed, candidates, createGame, currentPlayer, DEFAULT_OPTIONS, engine, fitOptions, maxIntruders, outcome, POINTS, ranking, reduce, speakers, wordOf,
  type Action, type Options, type Role, type State,
} from '../logic/engine';

const pair = { a: 'café', b: 'thé' };
const make = (n: number, o: Partial<Options> = {}, seed = 1) => createGame(makePlayers(n), { ...DEFAULT_OPTIONS, ...o }, pair, seeded(seed));
const fixed = (roles: Role[], o: Partial<Options> = {}): State => {
  const s = make(roles.length, o);
  return { ...s, words: { agent: 'café', taupe: 'thé' }, order: s.players.map((p) => p.id), roles: Object.fromEntries(s.players.map((p, i) => [p.id, roles[i]!])) };
};
const toVote = (s: State): State => {
  while (s.phase === 'distribution') s = reduce(s, { t: 'vu' });
  while (s.phase === 'indices') s = reduce(s, { t: 'indice' });
  return reduce(s, { t: 'finDebat' });
};
const expel = (s: State, id: string): State => {
  s = toVote(s);
  while (s.phase === 'vote') {
    const voter = currentPlayer(s)!;
    s = reduce(s, { t: 'vote', target: voter === id ? candidates(s, voter)[0]! : id });
  }
  return reduce(s, { t: 'suite' });
};

test.each([4, 5, 6, 7, 8, 9, 10, 11, 12])('distribution à %i joueurs', (n) => {
  for (let taupes = 1; taupes <= 6; taupes++) {
    for (const blanc of [true, false]) {
      const o = fitOptions({ ...DEFAULT_OPTIONS, taupes, blanc }, n);
      const s = make(n, { taupes, blanc }, n * taupes);
      const roles = Object.values(s.roles);
      expect(roles).toHaveLength(n);
      expect(roles.filter((r) => r === 'taupe')).toHaveLength(o.taupes);
      expect(roles.filter((r) => r === 'blanc')).toHaveLength(o.blanc ? 1 : 0);
      expect(roles.filter((r) => r === 'agent').length).toBeGreaterThan(o.taupes + (o.blanc ? 1 : 0));
      expect(o.taupes).toBeGreaterThanOrEqual(1);
    }
  }
  expect(blankAllowed(n)).toBe(n >= 5);
  expect(maxIntruders(n)).toBe(Math.floor((n - 1) / 2));
});

test('chacun voit le bon mot, et la personne sans mot ne commence jamais', () => {
  for (let seed = 0; seed < 300; seed++) {
    const s = make(6, {}, seed);
    for (const { id } of s.players) expect(wordOf(s, id)).toBe(s.roles[id] === 'agent' ? s.words.agent : s.roles[id] === 'taupe' ? s.words.taupe : null);
    expect(s.roles[speakers(s)[0]!]).not.toBe('blanc');
    expect([s.words.agent, s.words.taupe].sort()).toEqual(['café', 'thé']);
  }
});

test('le mot des agents change de côté d’une mission à l’autre', () => {
  const seen = new Set(Array.from({ length: 40 }, (_, i) => make(5, {}, i).words.agent));
  expect(seen).toEqual(new Set(['café', 'thé']));
});

test('tous les intrus sortis : les agents gagnent 2 points chacun, éliminés compris', () => {
  let s = expel(fixed(['taupe', 'agent', 'agent', 'agent', 'agent']), 'j2');
  s = reduce(s, { t: 'suite' });
  expect(s.phase).toBe('indices');
  expect(s.round).toBe(2);
  s = reduce(expel(s, 'j1'), { t: 'suite' });
  expect(s.phase).toBe('bilan');
  expect(s.winner).toBe('agents');
  expect(s.scores).toEqual({ j1: 0, j2: POINTS.agent, j3: 2, j4: 2, j5: 2 });
});

test('un seul agent restant : les intrus encore là gagnent', () => {
  let s = fixed(['taupe', 'blanc', 'agent', 'agent', 'agent']);
  s = reduce(expel(s, 'j3'), { t: 'suite' });
  expect(s.phase).toBe('indices');
  s = reduce(expel(s, 'j4'), { t: 'suite' });
  expect(s.winner).toBe('intrus');
  expect(s.gains).toEqual({ j1: POINTS.taupe, j2: POINTS.blancSurvit, j3: 0, j4: 0, j5: 0 });
});

test('Page blanche démasquée : elle devine, avec tolérance aux accents', () => {
  let s = expel(fixed(['taupe', 'blanc', 'agent', 'agent', 'agent']), 'j2');
  expect(s.phase).toBe('verdict');
  s = reduce(s, { t: 'suite' });
  expect(s.phase).toBe('devine');
  const right = reduce(reduce(s, { t: 'devine', text: ' CAFE ' }), { t: 'suite' });
  expect(right.winner).toBe('blanc');
  expect(right.scores.j2).toBe(POINTS.blancDevine);
  const wrong = reduce(s, { t: 'devine', text: 'thé' });
  expect(wrong.guess!.right).toBe(false);
  expect(reduce(wrong, { t: 'suite' }).phase).toBe('indices');
  expect(reduce(reduce(wrong, { t: 'accepte' }), { t: 'suite' }).winner).toBe('blanc');
});

test('égalité : second tour, puis manche suivante sans élimination', () => {
  let s = toVote(fixed(['taupe', 'agent', 'agent', 'agent'], { voteMode: 'leve', blanc: false }));
  s = reduce(reduce(s, { t: 'mainLevee', targets: ['j1', 'j2'] }), { t: 'suite' });
  expect(s.phase).toBe('vote');
  expect(candidates(s)).toEqual(['j1', 'j2']);
  expect(reduce(s, { t: 'mainLevee', targets: ['j3'] })).toBe(s);
  s = reduce(reduce(s, { t: 'mainLevee', targets: ['j1', 'j2'] }), { t: 'suite' });
  expect(s.phase).toBe('indices');
  expect(s.out).toEqual([]);
  s = reduce(reduce(toVote(s), { t: 'mainLevee', targets: [] }), { t: 'suite' });
  expect(s.round).toBe(3);
});

test('les points s’additionnent d’une mission à l’autre, puis le classement gère les ex aequo', () => {
  const first = reduce(expel(fixed(['taupe', 'agent', 'agent', 'agent']), 'j1'), { t: 'suite' });
  const second = createGame(first.players, first.options, { a: 'x', b: 'y' }, seeded(3), first);
  expect(second.mission).toBe(2);
  expect(second.scores).toEqual(first.scores);
  expect(ranking(first).map((r) => r.rank)).toEqual([1, 1, 1, 4]);
  expect(engine.isFinished(first)).toBe(false);
  expect(engine.isFinished(reduce(first, { t: 'clore' }))).toBe(true);
});

test('issue : cas limites', () => {
  const s = fixed(['taupe', 'agent', 'agent', 'agent']);
  expect(outcome({ ...s, out: ['j2'] })).toBeNull();
  expect(outcome({ ...s, out: ['j2', 'j3'] })).toBe('intrus');
  expect(outcome({ ...s, out: ['j1', 'j2', 'j3'] })).toBe('agents');
});

function act(s: State, rng: Rng): Action {
  switch (s.phase) {
    case 'distribution': return { t: 'vu' };
    case 'indices': return { t: 'indice' };
    case 'debat': return rng() < 0.7 ? { t: 'finDebat' } : { t: 'tick' };
    case 'vote': return s.options.voteMode === 'secret'
      ? { t: 'vote', target: rng() < 0.1 ? null : pick(rng, candidates(s, currentPlayer(s)!)) }
      : { t: 'mainLevee', targets: sample(rng, candidates(s), pick(rng, [0, 1, 1, 2])) };
    case 'devine': return { t: 'devine', text: rng() < 0.3 ? s.words.agent : 'rien' };
    default: return { t: 'suite' };
  }
}
test('1 000 missions au hasard : toujours une fin, des points cohérents et une reprise fidèle', () => {
  for (let seed = 0; seed < 1000; seed++) {
    const rng = seeded(seed);
    let s = make(4 + (seed % 9), { taupes: 1 + (seed % 5), blanc: seed % 2 === 0, voteMode: seed % 3 ? 'secret' : 'leve' }, seed);
    let n = 0;
    while (s.phase !== 'bilan') {
      const next = reduce(s, act(s, rng));
      expect(next).not.toBe(s);
      if (seed % 50 === 0) expect(unpackSession(engine, JSON.parse(JSON.stringify(packSession(1, next))))).toEqual(next);
      s = next;
      if (++n > 3000) throw new Error('sans fin');
    }
    const total = Object.values(s.gains).reduce((x, y) => x + y, 0);
    expect(total).toBeGreaterThan(0);
    if (s.winner === 'agents') expect(alive(s).every((id) => s.roles[id] === 'agent')).toBe(true);
  }
});

test('contenu : au moins 200 paires, sans doublon', () => {
  expect(PAIRS.length).toBeGreaterThanOrEqual(200);
  expect(new Set(PAIRS.map((p) => [p.a, p.b].sort().join('|'))).size).toBe(PAIRS.length);
  const words = PAIRS.flatMap((p) => [p.a, p.b]);
  expect(new Set(words).size).toBe(words.length);
  // Le mot des taupes ne doit jamais être accepté à la place de celui des agents.
  expect(PAIRS.filter((p) => sameWord(p.a, p.b) || sameWord(p.b, p.a))).toEqual([]);
  for (const p of PAIRS) { expect(p.a && p.b).toBeTruthy(); expect(pairId(p)).toContain('|'); expect(Math.max(p.a.length, p.b.length)).toBeLessThan(26); }
});
