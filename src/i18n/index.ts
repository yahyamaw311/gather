/**
 * Textes d'interface. Chaque jeu déclare ses textes dans un seul fichier `strings.ts` et l'interface
 * commune dans `src/i18n/common.ts`. Pour ajouter l'anglais : ajouter une clé `en` de même forme
 * dans ces fichiers, puis choisir la langue ici.
 */
export type Locale = 'fr' | 'en';

export const LOCALE = 'fr' as Locale;

/** Espaces insécables du français : un « ? » ou un guillemet ne passe jamais seul à la ligne. */
export function typo(text: string): string {
  return text.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
}

function polish(value: unknown): unknown {
  if (typeof value === 'string') return typo(value);
  if (Array.isArray(value)) return value.map(polish);
  if (typeof value === 'function') return (...args: unknown[]) => polish((value as (...a: unknown[]) => unknown)(...args));
  if (value !== null && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, polish(v)]));
  return value;
}

export function defineStrings<T extends object>(table: { fr: T; en?: T }): T {
  const texts = table[LOCALE] ?? table.fr;
  return LOCALE === 'fr' ? (polish(texts) as T) : texts;
}

const ELISION = /^[aeiouyhàâäéèêëîïôöùûüœæ]/i;

/** « de Léa », « d'Alice » */
export function de(name: string): string {
  return ELISION.test(name) ? `d’${name}` : `de ${name}`;
}

export function plural(n: number, one: string, many: string): string {
  return Math.abs(n) >= 2 ? many : one;
}

/** « Léa », « Léa et Tom », « Léa, Tom et Zoé » */
export function listNames(names: readonly string[]): string {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} et ${names[names.length - 1]}`;
}
