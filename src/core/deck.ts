import { shuffle, type Rng } from './random';

/**
 * Pioche `count` cartes en évitant celles jouées récemment.
 * Les cartes jamais vues passent en premier (mélangées), puis les plus anciennes :
 * `recent` est ordonné de la plus ancienne à la plus récente.
 */
export function drawFresh<T>(
  rng: Rng,
  pool: readonly T[],
  count: number,
  recent: readonly string[],
  idOf: (item: T) => string,
): T[] {
  const age = new Map<string, number>();
  recent.forEach((id, index) => age.set(id, index));
  const fresh: T[] = [];
  const seen: T[] = [];
  for (const item of pool) (age.has(idOf(item)) ? seen : fresh).push(item);
  seen.sort((a, b) => (age.get(idOf(a)) ?? 0) - (age.get(idOf(b)) ?? 0));
  const result = shuffle(rng, fresh).slice(0, count);
  if (result.length < count) {
    // Il faut réutiliser des cartes : on prend les plus anciennes, dans un ordre mélangé.
    result.push(...shuffle(rng, seen.slice(0, count - result.length)));
  }
  return result;
}

/** Ajoute des identifiants à l'historique, sans doublon, en gardant les `limit` plus récents. */
export function remember(recent: readonly string[], ids: readonly string[], limit: number): string[] {
  const added = new Set(ids);
  const next = [...recent.filter((id) => !added.has(id)), ...added];
  return next.slice(Math.max(0, next.length - limit));
}

/** Taille d'historique : on garde au plus 70 % du paquet pour qu'il reste toujours du neuf. */
export function historyLimit(poolSize: number): number {
  return Math.floor(poolSize * 0.7);
}
