import { pick, type Rng } from '../random';

export interface CustomCard {
  id: string;
  text: string;
  /** Sorte de carte, propre au jeu (« action », « verite »…). */
  kind: string;
}
export const CUSTOM_MAX = 200;
export const CUSTOM_LENGTH = 140;

export const cleanText = (text: string): string => text.replace(/\s+/g, ' ').trim().slice(0, CUSTOM_LENGTH);
const key = (text: string) => cleanText(text).toLocaleLowerCase('fr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

export type CustomError = 'court' | 'doublon' | 'plein';
export function checkCustom(cards: readonly CustomCard[], text: string, kind: string): CustomError | null {
  if (key(text).length < 3) return 'court';
  if (cards.some((c) => c.kind === kind && key(c.text) === key(text))) return 'doublon';
  return cards.length >= CUSTOM_MAX ? 'plein' : null;
}
export function addCustom(cards: readonly CustomCard[], text: string, kind: string): CustomCard[] {
  if (checkCustom(cards, text, kind)) return [...cards];
  const next = cards.reduce((max, c) => Math.max(max, Number(c.id.slice(6)) || 0), 0) + 1;
  return [...cards, { id: `perso-${next}`, text: cleanText(text), kind }];
}
/** Relit une liste stockée en écartant tout ce qui n'a pas la bonne forme. */
export function readCustom(raw: unknown): CustomCard[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  return raw.filter((c): c is CustomCard => {
    const ok = typeof c?.id === 'string' && c.id.startsWith('perso-') && typeof c.text === 'string' && typeof c.kind === 'string' && !seen.has(c.id);
    if (ok) seen.add(c.id);
    return ok;
  }).slice(0, CUSTOM_MAX);
}

export interface Drawn {
  id: string;
  text: string;
}
/**
 * Tire la prochaine carte : jamais une carte déjà sortie dans la partie, tant qu'il en reste,
 * et de préférence une carte absente des parties récentes. Une carte personnelle sort environ une fois sur trois.
 */
export function drawNext(rng: Rng, pool: readonly Drawn[], custom: readonly Drawn[], used: readonly string[], recent: readonly string[]): Drawn {
  const out = new Set(used);
  const mine = custom.filter((c) => !out.has(c.id));
  if (mine.length > 0 && rng() < 0.34) return pick(rng, mine);
  const old = new Set(recent);
  const left = pool.filter((c) => !out.has(c.id));
  const fresh = left.filter((c) => !old.has(c.id));
  return pick(rng, fresh.length > 0 ? fresh : left.length > 0 ? left : mine.length > 0 ? mine : pool);
}
