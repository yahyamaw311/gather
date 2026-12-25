import { historyLimit, remember } from './deck';
import { readJson, writeJson } from './storage';

const cache = new Map<string, string[]>();

/** Historique des cartes récentes d'un paquet, conservé d'une partie à l'autre. */
export async function loadHistory(deck: string): Promise<string[]> {
  const cached = cache.get(deck);
  if (cached) return cached;
  const stored = (await readJson<string[]>(`recent/${deck}`)) ?? [];
  const list = Array.isArray(stored) ? stored.filter((x) => typeof x === 'string') : [];
  cache.set(deck, list);
  return list;
}

export function getHistory(deck: string): string[] {
  return cache.get(deck) ?? [];
}

export function addToHistory(deck: string, ids: readonly string[], poolSize: number): void {
  const next = remember(getHistory(deck), ids, historyLimit(poolSize));
  cache.set(deck, next);
  void writeJson(`recent/${deck}`, next);
}
