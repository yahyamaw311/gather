import { addCustom, checkCustom, CUSTOM_MAX, drawNext, readCustom, type CustomCard } from '../cards/custom';
import { seeded } from '../random';

test('ajout : nettoyage, doublons par sorte, limite, identifiants jamais réutilisés', () => {
  let cards = addCustom([], '  Danse   comme un  crabe ', 'action');
  expect(cards).toEqual([{ id: 'perso-1', text: 'Danse comme un crabe', kind: 'action' }]);
  expect(checkCustom(cards, 'danse comme un CRABE !', 'action')).toBe('doublon');
  expect(checkCustom(cards, 'danse comme un crabe', 'verite')).toBeNull();
  expect(checkCustom(cards, ' ! ', 'action')).toBe('court');
  cards = addCustom(addCustom(cards, 'Deuxième carte', 'action'), 'Troisième carte', 'action').filter((c) => c.id !== 'perso-2');
  expect(addCustom(cards, 'Quatrième carte', 'action').at(-1)!.id).toBe('perso-4');
  const full = Array.from({ length: CUSTOM_MAX }, (_, i): CustomCard => ({ id: `perso-${i + 1}`, text: `carte ${i}`, kind: 'action' }));
  expect(checkCustom(full, 'une de plus', 'action')).toBe('plein');
});

test('lecture d’un stockage abîmé', () => {
  expect(readCustom(null)).toEqual([]);
  expect(readCustom([{ id: 'perso-1', text: 'ok', kind: 'action' }, { id: 'perso-1', text: 'double', kind: 'action' }, { id: 3 }, 'x', { id: 'autre', text: 'a', kind: 'b' }])).toHaveLength(1);
});

test('tirage : pas de répétition, cartes récentes en dernier, cartes du groupe mélangées', () => {
  const pool = Array.from({ length: 30 }, (_, i) => ({ id: `p${i}`, text: `${i}` }));
  const mine = [{ id: 'perso-1', text: 'a' }, { id: 'perso-2', text: 'b' }];
  const recent = pool.slice(0, 20).map((c) => c.id);
  for (let seed = 0; seed < 50; seed++) {
    const rng = seeded(seed);
    const used: string[] = [];
    for (let i = 0; i < 32; i++) used.push(drawNext(rng, pool, mine, used, recent).id);
    expect(new Set(used).size).toBe(32);
    const fromPool = used.filter((id) => id.startsWith('p') && !id.startsWith('perso'));
    expect(fromPool.slice(0, 10).some((id) => recent.includes(id))).toBe(false);
    // Tout est sorti : on recommence plutôt que de bloquer.
    expect(drawNext(rng, pool, mine, used, recent)).toBeDefined();
  }
  expect(drawNext(seeded(1), pool, [], [], []).id).toMatch(/^p\d/);
});
