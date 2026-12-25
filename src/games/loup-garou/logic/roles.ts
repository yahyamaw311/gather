export const ROLE_IDS = ['loup', 'villageois', 'voyante', 'sorciere', 'chasseur', 'cupidon', 'petite-fille', 'garde'] as const;
export type RoleId = (typeof ROLE_IDS)[number];

/** Rôles uniques : présents ou absents. Les villageois complètent toujours la table. */
export const SPECIALS = ['voyante', 'sorciere', 'chasseur', 'cupidon', 'petite-fille', 'garde'] as const satisfies readonly RoleId[];
export type SpecialId = (typeof SPECIALS)[number];

export interface Composition {
  loups: number;
  specials: SpecialId[];
}

export const MIN_PLAYERS = 6;
export const MAX_PLAYERS = 16;

const SUGGESTED: Record<number, Composition> = {
  6: { loups: 1, specials: ['voyante', 'chasseur'] },
  7: { loups: 2, specials: ['voyante', 'sorciere', 'chasseur', 'garde'] },
  8: { loups: 2, specials: ['voyante', 'sorciere', 'chasseur'] },
  9: { loups: 2, specials: ['voyante', 'sorciere', 'chasseur', 'cupidon'] },
  10: { loups: 2, specials: ['voyante', 'sorciere', 'chasseur', 'cupidon', 'petite-fille'] },
  11: { loups: 3, specials: ['voyante', 'sorciere', 'chasseur', 'cupidon', 'petite-fille', 'garde'] },
  12: { loups: 3, specials: ['voyante', 'sorciere', 'chasseur', 'cupidon', 'petite-fille', 'garde'] },
  13: { loups: 3, specials: ['voyante', 'sorciere', 'chasseur', 'cupidon', 'petite-fille', 'garde'] },
  14: { loups: 3, specials: ['voyante', 'sorciere', 'chasseur', 'cupidon', 'petite-fille', 'garde'] },
  15: { loups: 4, specials: ['voyante', 'sorciere', 'chasseur', 'cupidon', 'petite-fille', 'garde'] },
  16: { loups: 4, specials: ['voyante', 'sorciere', 'chasseur', 'cupidon', 'petite-fille', 'garde'] },
};

export function suggest(players: number): Composition {
  const n = Math.max(MIN_PLAYERS, Math.min(MAX_PLAYERS, players));
  const c = SUGGESTED[n]!;
  return { loups: c.loups, specials: [...c.specials] };
}

/** Les loups doivent rester minoritaires au départ. */
export function maxWolves(players: number): number {
  return Math.max(1, Math.floor((players - 1) / 2));
}

export function villagers(c: Composition, players: number): number {
  return players - c.loups - c.specials.length;
}

export function isValid(c: Composition, players: number): boolean {
  return (
    players >= MIN_PLAYERS && players <= MAX_PLAYERS &&
    c.loups >= 1 && c.loups <= maxWolves(players) &&
    new Set(c.specials).size === c.specials.length &&
    villagers(c, players) >= 0
  );
}

/** Le paquet de cartes à distribuer. */
export function deckOf(c: Composition, players: number): RoleId[] {
  return [
    ...Array.from({ length: c.loups }, () => 'loup' as const),
    ...c.specials,
    ...Array.from({ length: Math.max(0, villagers(c, players)) }, () => 'villageois' as const),
  ];
}

/** Vers qui penche la composition : aide affichée pendant la préparation. */
export function balance(c: Composition, players: number): 'loups' | 'equilibre' | 'village' {
  const power: Record<SpecialId, number> = { voyante: 1.5, sorciere: 1.4, chasseur: 0.8, cupidon: -0.4, 'petite-fille': 0.6, garde: 1 };
  const village = players - c.loups + c.specials.reduce((sum, r) => sum + power[r], 0);
  const perWolf = village / Math.max(1, c.loups);
  if (perWolf < 3.6) return 'loups';
  if (perWolf > 7.4) return 'village';
  return 'equilibre';
}
