import { matches, NO_FILTER, fold } from '@/hub/filter';
import { GAMES } from '@/games/registry';
import { drawFresh, historyLimit, remember } from '../deck';
import { sameWord } from '../guess';
import { cleanName, isNameTaken, nextLook, usePlayers } from '../players/store';
import { NAME_MAX } from '../players/types';
import { seeded, shuffle } from '../random';
import { packSession, unpackSession } from '../session/session';
import { clock } from '../time';
import { tally } from '../vote';
import { de, listNames } from '@/i18n';
import { makePlayers } from '@/testing/players';

const id = (x: string) => x;

describe('pioche', () => {
  const pool = Array.from({ length: 20 }, (_, i) => `c${i}`);
  test('évite les cartes récentes tant qu’il en reste des neuves', () => {
    const recent = pool.slice(0, 12);
    const drawn = drawFresh(seeded(1), pool, 8, recent, id);
    expect(new Set(drawn).size).toBe(8);
    expect(drawn.some((c) => recent.includes(c))).toBe(false);
  });
  test('reprend les plus anciennes quand il en manque', () => {
    const drawn = drawFresh(seeded(2), pool, 10, pool.slice(0, 14), id);
    expect(drawn).toHaveLength(10);
    expect(new Set(drawn).size).toBe(10);
    for (const old of ['c0', 'c1', 'c2', 'c3']) expect(drawn).toContain(old);
    expect(drawn).not.toContain('c13');
  });
  test('ne dépasse jamais le paquet', () => {
    expect(drawFresh(seeded(3), pool, 99, [], id)).toHaveLength(20);
  });
  test('l’historique reste borné et sans doublon', () => {
    let h: string[] = [];
    for (let i = 0; i < 50; i++) h = remember(h, [`c${i % 20}`], historyLimit(20));
    expect(h.length).toBe(14);
    expect(new Set(h).size).toBe(14);
    expect(h.at(-1)).toBe('c9');
  });
  test('plusieurs parties de suite ne répètent pas les cartes', () => {
    let recent: string[] = [];
    const seen = new Set<string>();
    for (let g = 0; g < 4; g++) {
      const cards = drawFresh(seeded(g), pool, 3, recent, id);
      cards.forEach((c) => { expect(seen.has(c)).toBe(false); seen.add(c); });
      recent = remember(recent, cards, historyLimit(20));
    }
  });
});

test('mélange : permutation complète et reproductible', () => {
  const list = Array.from({ length: 40 }, (_, i) => i);
  expect([...shuffle(seeded(5), list)].sort((a, b) => a - b)).toEqual(list);
  expect(shuffle(seeded(5), list)).toEqual(shuffle(seeded(5), list));
});

test('vote : égalités et bulletins blancs', () => {
  expect(tally({ a: 'x', b: 'y', c: 'x' }).leaders).toEqual(['x']);
  expect(tally({ a: 'x', b: 'y', c: null }).leaders.sort()).toEqual(['x', 'y']);
  expect(tally({ a: null, b: null })).toEqual({ counts: {}, leaders: [], cast: 0 });
});

test('réponse tapée : accents, article, pluriel et faute de frappe', () => {
  expect(sameWord('le chateau', 'Château')).toBe(true);
  expect(sameWord('crepes', 'Crêpe')).toBe(true);
  expect(sameWord('hipopotame', 'Hippopotame')).toBe(true);
  expect(sameWord('l’ile', 'Île')).toBe(true);
  expect(sameWord('coq', 'Clé')).toBe(false);
  expect(sameWord('', 'Clé')).toBe(false);
  expect(sameWord('loup', 'Loupe')).toBe(true);
  expect(sameWord('mouton', 'Moutarde')).toBe(false);
});

describe('sauvegarde', () => {
  const engine = { version: 3, isFinished: (s: { done: boolean }) => s.done };
  test('aller-retour JSON', () => {
    const raw = JSON.parse(JSON.stringify(packSession(3, { done: false, n: 4 })));
    expect(unpackSession(engine, raw)).toEqual({ done: false, n: 4 });
  });
  test('ignore une partie finie, une autre version ou une donnée abîmée', () => {
    expect(unpackSession(engine, packSession(3, { done: true }))).toBeNull();
    expect(unpackSession(engine, packSession(2, { done: false }))).toBeNull();
    expect(unpackSession(engine, null)).toBeNull();
    expect(unpackSession({ version: 3, isFinished: () => { throw new Error('x'); } }, packSession(3, {}))).toBeNull();
  });
});

describe('groupe de joueurs', () => {
  beforeEach(() => usePlayers.setState({ players: [] }));
  test('ajout, doublon, déplacement, retrait', () => {
    const { add, move, remove } = usePlayers.getState();
    const a = add('  Léa   Marie ')!;
    expect(a.name).toBe('Léa Marie');
    expect(add('léa marie')).toBeNull();
    expect(add('   ')).toBeNull();
    const b = add('Tom')!;
    expect(b.avatar).not.toBe(a.avatar);
    expect(b.color).not.toBe(a.color);
    move(b.id, -1);
    expect(usePlayers.getState().players.map((p) => p.name)).toEqual(['Tom', 'Léa Marie']);
    move(b.id, -1);
    expect(usePlayers.getState().players[0]!.id).toBe(b.id);
    remove(b.id);
    expect(usePlayers.getState().players).toHaveLength(1);
  });
  test('nom borné, avatars variés', () => {
    expect(cleanName('a'.repeat(40))).toHaveLength(NAME_MAX);
    const players = makePlayers(16);
    expect(nextLook(players.slice(0, 15)).avatar).toBe(players[15]!.avatar);
    expect(isNameTaken(players, 'CHLOÉ')).toBe(true);
    expect(isNameTaken(players, 'chloé', players[2]!.id)).toBe(false);
  });
});

describe('recherche du hub', () => {
  test('sans accents, par nom, famille ou mot-clé', () => {
    const game = GAMES[0]!.manifest;
    expect(fold('Vérité ?')).toBe('verite');
    expect(matches(game, { ...NO_FILTER, query: 'imposteur' }, [])).toBe(true);
    expect(matches(game, { ...NO_FILTER, query: 'zzz' }, [])).toBe(false);
    expect(matches(game, { ...NO_FILTER, players: 2 }, [])).toBe(false);
    expect(matches(game, { ...NO_FILTER, favoritesOnly: true }, [])).toBe(false);
    expect(matches(game, { ...NO_FILTER, favoritesOnly: true }, [game.id])).toBe(true);
  });
});

test('textes', () => {
  expect(de('Alice')).toBe('d’Alice');
  expect(de('Tom')).toBe('de Tom');
  expect(listNames(['A', 'B', 'C'])).toBe('A, B et C');
  expect(clock(185)).toBe('3:05');
});
