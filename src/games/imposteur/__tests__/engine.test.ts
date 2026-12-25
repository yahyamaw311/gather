import { seeded, type Rng } from '@/core/random';
import { packSession, unpackSession } from '@/core/session/session';
import { makePlayers } from '@/testing/players';
import { ALL_WORDS, CATEGORIES, wordsFor } from '../content/words';
import {
  alive, candidates, createGame, currentPlayer, DEFAULT_OPTIONS, engine, isImpostor, maxImpostors, reduce, speakers, type Options, type State,
} from '../logic/engine';

const secret = { word: 'Pingouin', hint: 'froid', category: 'animaux' };
const make = (n: number, o: Partial<Options> = {}, seed = 1) => createGame(makePlayers(n), { ...DEFAULT_OPTIONS, ...o }, secret, seeded(seed));

function deal(s: State): State {
  for (let i = 0; i < s.players.length; i++) s = reduce(s, { t: 'vu' });
  return s;
}
function toVote(s: State): State {
  if (s.phase === 'distribution') s = deal(s);
  while (s.phase === 'indices') s = reduce(s, { t: 'indice' });
  return reduce(s, { t: 'finDebat' });
}
function voteAll(s: State, choose: (voter: string) => string | null): State {
  while (s.phase === 'vote') s = reduce(s, { t: 'vote', target: choose(currentPlayer(s)!) });
  return s;
}

test.each([3, 4, 5, 6, 7, 8, 9, 10, 11, 12])('distribution à %i joueurs : toujours le bon nombre d’imposteurs', (n) => {
  for (let k = 1; k <= 5; k++) {
    for (let seed = 0; seed < 20; seed++) {
      const s = make(n, { impostors: k }, seed);
      const expected = Math.min(k, maxImpostors(n));
      expect(new Set(s.impostors).size).toBe(expected);
      expect(s.impostors.length).toBeLessThan(n - s.impostors.length + 1);
      expect(s.impostors.every((id) => s.players.some((p) => p.id === id))).toBe(true);
    }
  }
});

test('le rôle est réparti équitablement', () => {
  const hits: Record<string, number> = {};
  for (let seed = 0; seed < 4000; seed++) {
    const guilty = make(5, {}, seed).impostors[0]!;
    hits[guilty] = (hits[guilty] ?? 0) + 1;
  }
  for (const n of Object.values(hits)) expect(n).toBeGreaterThan(650);
  expect(Object.keys(hits)).toHaveLength(5);
});

test('chacun voit son mot, puis parle le bon nombre de fois', () => {
  let s = make(4, { clueRounds: 2 });
  expect(currentPlayer(s)).toBe('j1');
  s = deal(s);
  expect(s.phase).toBe('indices');
  const spoken: string[] = [];
  while (s.phase === 'indices') { spoken.push(currentPlayer(s)!); s = reduce(s, { t: 'indice' }); }
  expect(spoken).toHaveLength(8);
  for (const p of s.players) expect(spoken.filter((x) => x === p.id)).toHaveLength(2);
  expect(s.phase).toBe('debat');
});

test('le débat s’arrête à zéro et peut être prolongé', () => {
  let s = deal(make(3, { clueRounds: 1, debateSeconds: 60 }));
  while (s.phase === 'indices') s = reduce(s, { t: 'indice' });
  s = reduce(s, { t: 'temps', seconds: 30 });
  expect(s.remaining).toBe(90);
  for (let i = 0; i < 89; i++) s = reduce(s, { t: 'tick' });
  expect(s.phase).toBe('debat');
  expect(reduce(s, { t: 'tick' }).phase).toBe('vote');
});

test('on ne peut pas voter pour soi ni pour un joueur sorti', () => {
  const s = toVote(make(5));
  const me = currentPlayer(s)!;
  expect(candidates(s, me)).not.toContain(me);
  expect(reduce(s, { t: 'vote', target: me })).toBe(s);
  expect(reduce(s, { t: 'vote', target: 'inconnu' })).toBe(s);
});

test('imposteur démasqué qui rate le mot : les innocents gagnent', () => {
  let s = toVote(make(5));
  const guilty = s.impostors[0]!;
  s = voteAll(s, (v) => (v === guilty ? alive(s).find((x) => x !== v)! : guilty));
  expect(s.accused).toBe(guilty);
  s = reduce(s, { t: 'suite' });
  expect(s.phase).toBe('identite');
  s = reduce(s, { t: 'suite' });
  expect(s.phase).toBe('devine');
  s = reduce(s, { t: 'devine', text: 'girafe' });
  expect(s.guess?.right).toBe(false);
  s = reduce(s, { t: 'suite' });
  expect([s.phase, s.winner, s.reason]).toEqual(['fin', 'innocents', 'demasque']);
});

test('imposteur démasqué qui trouve le mot : il gagne', () => {
  let s = toVote(make(5, { voteMode: 'leve' }));
  s = reduce(s, { t: 'mainLevee', target: s.impostors[0]! });
  s = reduce(reduce(s, { t: 'suite' }), { t: 'suite' });
  s = reduce(s, { t: 'devine', text: 'le pingouin' });
  s = reduce(s, { t: 'suite' });
  expect([s.winner, s.reason]).toEqual(['imposteurs', 'mot']);
});

test('le groupe peut accepter une réponse proche', () => {
  let s = toVote(make(5, { voteMode: 'leve' }));
  s = reduce(s, { t: 'mainLevee', target: s.impostors[0]! });
  s = reduce(reduce(reduce(s, { t: 'suite' }), { t: 'suite' }), { t: 'devine', text: 'manchot' });
  s = reduce(reduce(s, { t: 'accepte' }), { t: 'suite' });
  expect(s.winner).toBe('imposteurs');
});

test('égalité : second tour entre les ex æquo, puis personne ne sort', () => {
  let s = toVote(make(6));
  const [a, b] = ['j1', 'j2'];
  s = voteAll(s, (v) => (v === a ? b : v === b ? a : v === 'j3' || v === 'j4' ? a : b));
  expect(s.accused).toBeNull();
  s = reduce(s, { t: 'suite' });
  expect(s.phase).toBe('vote');
  expect(s.runoff?.slice().sort()).toEqual([a, b]);
  expect(candidates(s, 'j5').sort()).toEqual([a, b]);
  expect(reduce(s, { t: 'vote', target: 'j6' })).toBe(s);
  s = voteAll(s, () => null);
  s = reduce(s, { t: 'suite' });
  expect(s.phase).toBe('indices');
  expect(s.round).toBe(2);
  expect(s.out).toEqual([]);
  expect(s.runoff).toBeNull();
});

test('verdict unique : une erreur donne la victoire aux imposteurs', () => {
  let s = toVote(make(7, { endMode: 'unique', voteMode: 'leve' }));
  const innocent = s.players.find((p) => !isImpostor(s, p.id))!.id;
  s = reduce(s, { t: 'mainLevee', target: innocent });
  s = reduce(reduce(s, { t: 'suite' }), { t: 'suite' });
  expect([s.phase, s.winner, s.reason]).toEqual(['fin', 'imposteurs', 'erreur']);
});

test('élimination : on continue jusqu’à la parité', () => {
  let s = toVote(make(5, { voteMode: 'leve' }));
  let rounds = 0;
  while (s.phase !== 'fin') {
    const innocent = alive(s).find((id) => !isImpostor(s, id))!;
    s = reduce(s, { t: 'mainLevee', target: innocent });
    s = reduce(reduce(s, { t: 'suite' }), { t: 'suite' });
    rounds += 1;
    if (s.phase === 'indices') s = toVote(s);
  }
  expect(rounds).toBe(3);
  expect(s.reason).toBe('parite');
});

test('un joueur éliminé ne parle plus et ne vote plus', () => {
  let s = toVote(make(6, { voteMode: 'leve' }));
  const innocent = s.players.find((p) => !isImpostor(s, p.id))!.id;
  s = reduce(s, { t: 'mainLevee', target: innocent });
  s = reduce(reduce(s, { t: 'suite' }), { t: 'suite' });
  expect(speakers(s)).not.toContain(innocent);
  expect(alive(s)).not.toContain(innocent);
});

/** Joue au hasard, avec sauvegarde et reprise à chaque coup. */
function randomGame(n: number, o: Partial<Options>, rng: Rng, seed: number): State {
  let s = make(n, o, seed);
  for (let i = 0; i < 3000 && s.phase !== 'fin'; i++) {
    s = unpackSession(engine, JSON.parse(JSON.stringify(packSession(engine.version, s))))!;
    const people = candidates(s, currentPlayer(s) ?? undefined);
    const target = rng() < 0.1 ? null : people[Math.floor(rng() * people.length)]!;
    switch (s.phase) {
      case 'distribution': s = reduce(s, { t: 'vu' }); break;
      case 'indices': s = reduce(s, { t: 'indice' }); break;
      case 'debat': s = reduce(s, rng() < 0.7 ? { t: 'finDebat' } : { t: 'tick' }); break;
      case 'vote': s = reduce(s, s.options.voteMode === 'secret' ? { t: 'vote', target } : { t: 'mainLevee', target }); break;
      case 'devine': s = reduce(s, { t: 'devine', text: rng() < 0.2 ? 'Pingouin' : 'autre' }); break;
      default: s = reduce(s, { t: 'suite' });
    }
  }
  return s;
}

test('mille parties au hasard se terminent toutes avec un vainqueur cohérent', () => {
  const rng = seeded(99);
  for (let g = 0; g < 1000; g++) {
    const n = 3 + (g % 10);
    const s = randomGame(n, { impostors: 1 + (g % 4), endMode: g % 2 ? 'unique' : 'elimination', voteMode: g % 3 ? 'secret' : 'leve', clueRounds: 1 + (g % 3) }, rng, g);
    expect(s.phase).toBe('fin');
    expect(s.winner).not.toBeNull();
    const wolves = alive(s).filter((id) => isImpostor(s, id)).length;
    if (s.reason === 'demasque' && s.options.endMode === 'elimination') expect(wolves).toBe(0);
    if (s.reason === 'parite') expect(wolves).toBeGreaterThanOrEqual(alive(s).length - wolves);
  }
});

test('contenu : 10 catégories, 300 mots uniques, filtre par catégorie', () => {
  expect(CATEGORIES).toHaveLength(10);
  expect(new Set(ALL_WORDS.map((w) => w.word.toLowerCase())).size).toBeGreaterThanOrEqual(300);
  expect(wordsFor(['animaux']).every((w) => w.category === 'animaux')).toBe(true);
  expect(wordsFor([])).toHaveLength(ALL_WORDS.length);
});
