import { seeded, shuffle } from '@/core/random';
import { packSession, unpackSession } from '@/core/session/session';
import { leaders, makeTeams, maxTeams } from '@/core/teams';
import { fold } from '@/hub/filter';
import { makePlayers } from '@/testing/players';
import { CARDS } from '../content/cards';
import { createGame, currentWord, DEFAULT_OPTIONS, ENCORE_CARDS, engine, foundCount, modeOf, pileAfter, reduce, star, teamIndex, totals, type Action, type State } from '../logic/engine';

const run = (s: State, ...a: Action[]) => a.reduce(reduce, s);
const deck = ['a', 'b', 'c', 'd', 'e'];
const four = () => createGame(makePlayers(4), [['j1', 'j2'], ['j3', 'j4']], deck, { ...DEFAULT_OPTIONS, seconds: 30 });
const go: Action = { t: 'go' };
const yes: Action = { t: 'trouve' };
const wait = Array.from({ length: 30 }, (): Action => ({ t: 'tick' }));

test('une carte passée va sous la pile et revient', () => {
  let s = run(four(), { t: 'rideau', pile: deck }, go, { t: 'passe' });
  expect(s.pile).toEqual(['b', 'c', 'd', 'e', 'a']);
  s = run(s, yes, yes, yes, yes);
  expect(currentWord(s)).toBe('a');
  expect(reduce(s, { t: 'passe' })).toBe(s);
});

test('au temps écoulé, la carte en cours va au fond, ou compte si on la corrige', () => {
  const s = run(four(), { t: 'rideau', pile: deck }, go, yes, ...wait);
  expect(s).toMatchObject({ phase: 'bilan', cards: [{ word: 'a', found: true }, { word: 'b', found: false }] });
  const next = reduce(s, { t: 'suite' });
  expect(next.pile).toEqual(['c', 'd', 'e', 'b']);
  expect(next.scores[0]).toEqual([1, 0]);
  expect(star(next)).toBe('j3');
  const fixed = run(s, { t: 'corrige', i: 1 }, { t: 'suite' });
  expect(fixed.pile).toEqual(['c', 'd', 'e']);
  expect(fixed.scores[0]).toEqual([2, 0]);
});

test('pile vide : fin de l’acte, sauf si une correction remet une carte en jeu', () => {
  const s = run(four(), { t: 'rideau', pile: deck }, go, yes, yes, yes, yes, yes);
  expect(s.phase).toBe('bilan');
  expect(reduce(s, { t: 'suite' }).phase).toBe('entracte');
  const back = run(s, { t: 'corrige', i: 2 }, { t: 'suite' });
  expect(back).toMatchObject({ phase: 'pret', pile: ['c'] });
  expect(back.scores[0]).toEqual([4, 0]);
});

test('trois actes avec les mêmes cartes : parole, un mot, mime', () => {
  let s = four();
  const modes = [];
  for (let act = 0; act < 3; act++) {
    modes.push(modeOf(s));
    expect(reduce(s, { t: 'rideau', pile: ['a', 'b'] })).toBe(s);
    s = run(s, { t: 'rideau', pile: [...deck].reverse() }, go, yes, yes, yes, yes, yes, { t: 'suite' });
    if (act < 2) s = reduce(s, { t: 'acte' });
  }
  expect(modes).toEqual(['parole', 'mot', 'mime']);
  expect(s.phase).toBe('fin');
  // L'équipe suivante ouvre l'acte suivant.
  expect(s.scores).toEqual([[5, 0], [0, 5], [5, 0]]);
  expect(reduce(s, { t: 'rappel' })).toBe(s);
});

test('égalité : un rappel mimé entre les équipes en tête seulement', () => {
  const words = Array.from({ length: 20 }, (_, i) => `m${i}`);
  const base = createGame(makePlayers(6), [['j1', 'j2'], ['j3', 'j4'], ['j5', 'j6']], words, DEFAULT_OPTIONS);
  let s: State = { ...base, phase: 'fin', act: 2, scores: [[4, 0, 4], [3, 1, 3], [2, 1, 2]] };
  s = run(s, { t: 'rappel' }, { t: 'rideau', pile: words });
  expect(s.pile).toHaveLength(ENCORE_CARDS);
  expect(s.active).toEqual([0, 2]);
  const seen = new Set<number>();
  while (s.phase !== 'fin') {
    seen.add(teamIndex(s));
    s = run(s, go, yes, ...Array.from({ length: 45 }, (): Action => ({ t: 'tick' })), { t: 'suite' });
  }
  expect([...seen]).toEqual([0, 2]);
  expect(leaders(totals(s))).toHaveLength(1);
});

test.each([4, 5, 6, 9, 12, 16])('parties complètes au hasard à %i joueurs', (n) => {
  for (let seed = 1; seed <= 40; seed++) {
    const rng = seeded(seed * 31 + n);
    const players = makePlayers(n);
    const words = shuffle(rng, CARDS).slice(0, [20, 30, 40][seed % 3]).map((c) => c.text);
    let s = createGame(players, makeTeams(rng, players.map((p) => p.id), 2 + (seed % (maxTeams(n) - 1))), words, { seconds: 30, cards: words.length });
    let guard = 0;
    while (s.phase !== 'fin') {
      if (++guard > 5000) throw new Error('partie sans fin');
      if (s.phase === 'acte') s = reduce(s, { t: 'rideau', pile: shuffle(rng, s.deck) });
      else if (s.phase === 'entracte') { expect(s.scores[s.act]!.reduce((a, b) => a + b, 0)).toBe(words.length); s = reduce(s, { t: 'acte' }); }
      else if (s.phase === 'pret') { expect(s.teams[teamIndex(s)]).toContain(star(s)); s = reduce(s, go); }
      else if (s.phase === 'jeu') s = reduce(s, rng() < 0.2 ? yes : rng() < 0.15 ? { t: 'passe' } : { t: 'tick' });
      else {
        if (rng() < 0.2) s = reduce(s, { t: 'corrige', i: 0 });
        // Aucune carte perdue ni dédoublée.
        const left = pileAfter(s);
        expect(new Set(left).size).toBe(left.length);
        expect(left.length + foundCount(s) + s.scores[s.act]!.reduce((a, b) => a + b, 0)).toBe(words.length);
        s = reduce(s, { t: 'suite' });
      }
      if (seed < 6 && s.phase !== 'fin') expect(unpackSession(engine, JSON.parse(JSON.stringify(packSession(1, s))))).toEqual(s);
    }
    expect(totals(s).reduce((a, b) => a + b, 0)).toBe(words.length * 3);
  }
});

test('contenu : au moins 300 cartes, sans doublon ni carte vide', () => {
  expect(CARDS.length).toBeGreaterThanOrEqual(300);
  const names = CARDS.map((c) => fold(c.text).replace(/^(un|une|des) /, ''));
  expect(names.filter((w, i) => w === '' || names.indexOf(w) !== i)).toEqual([]);
});
