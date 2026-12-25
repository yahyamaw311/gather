/** Compte le contenu de chaque jeu, cherche les doublons et contrôle la forme des cartes. `npm run content` */
import { CARDS as AV } from '../src/games/action-verite/content/cards';
import { PLACES } from '../src/games/espion/content/places';
import { CATEGORIES as FRONT_CATEGORIES, WORDS as FRONT } from '../src/games/front/content/words';
import { ALL_WORDS, CATEGORIES } from '../src/games/imposteur/content/words';
import { CARDS as TABOO } from '../src/games/interdits/content/cards';
import { CARDS as NEVER } from '../src/games/jamais/content/cards';
import { CARDS as MIMES } from '../src/games/mimes/content/cards';
import { PAIRS } from '../src/games/undercover/content/pairs';

const errors: string[] = [];
const LITTLE = new Set('le la les l un une des de du d a au aux en et ou ton ta tes mon ma mes son sa ses qui que qu se s ne n pas ce cette dans sur pour avec par plus'.split(' '));
const fold = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
/** Mots porteurs de sens, au singulier : « les Ballons » et « un ballon » deviennent identiques. */
const stem = (t: string) => fold(t).split(' ').filter((w) => !LITTLE.has(w)).map((w) => (w.length > 3 ? w.replace(/[sx]$/, '') : w));
const key = (t: string) => stem(t).join(' ') || fold(t);

function duplicates(game: string, texts: readonly string[]): void {
  const seen = new Map<string, string>();
  for (const t of texts) {
    if (!t.trim()) errors.push(`${game} : texte vide`);
    const other = seen.get(key(t));
    if (other !== undefined) errors.push(`${game} : doublon « ${other} » / « ${t} »`);
    seen.set(key(t), t);
  }
}
/** Phrases dont presque tous les mots importants sont les mêmes. */
function lookalikes(game: string, texts: readonly string[], limit = 0.75): void {
  const sets = texts.map((t) => new Set(stem(t)));
  for (let i = 0; i < sets.length; i++) for (let j = i + 1; j < sets.length; j++) {
    const a = sets[i]!; const b = sets[j]!;
    const same = [...a].filter((w) => b.has(w)).length;
    if (same >= 2 && same / (a.size + b.size - same) >= limit) errors.push(`${game} : trop proches « ${texts[i]} » / « ${texts[j]} »`);
  }
}
const rows: [game: string, what: string, count: number, min: number][] = [];
const count = (game: string, what: string, n: number, min: number) => {
  rows.push([game, what, n, min]);
  if (n < min) errors.push(`${game} : ${n} ${what}, il en faut ${min}`);
};

count('Faux Frère', 'mots', ALL_WORDS.length, 300);
count('Faux Frère', 'catégories', CATEGORIES.length, 10);
duplicates('Faux Frère', ALL_WORDS.map((w) => w.word));
for (const w of ALL_WORDS) if (!w.hint || stem(w.hint).some((h) => stem(w.word).includes(h))) errors.push(`Faux Frère : l'indice de « ${w.word} » manque ou contient le mot`);

count('Double Fond', 'paires', PAIRS.length, 200);
duplicates('Double Fond', PAIRS.map((p) => [key(p.a), key(p.b)].sort().join(' + ')));
for (const p of PAIRS) if (!p.a || !p.b || key(p.a) === key(p.b)) errors.push(`Double Fond : paire incorrecte « ${p.a} | ${p.b} »`);

count('Terra Incognito', 'lieux', PLACES.length, 40);
count('Terra Incognito', 'rôles par lieu (minimum)', Math.min(...PLACES.map((p) => p.roles.length)), 8);
duplicates('Terra Incognito', PLACES.map((p) => p.name));
for (const p of PLACES) duplicates(`Terra Incognito, ${p.name}`, p.roles);

count("Tête d'affiche", 'mots', FRONT.length, 500);
count("Tête d'affiche", 'catégories', FRONT_CATEGORIES.length, 10);
duplicates("Tête d'affiche", FRONT.map((w) => w.text));

count('BZZT !', 'cartes', TABOO.length, 250);
duplicates('BZZT !', TABOO.map((c) => c.word));
for (const c of TABOO) {
  if (c.taboo.length !== 5) errors.push(`BZZT ! : « ${c.word} » a ${c.taboo.length} mots interdits`);
  duplicates(`BZZT !, ${c.word}`, c.taboo);
  if (c.taboo.some((t) => key(t) === key(c.word))) errors.push(`BZZT ! : « ${c.word} » est dans ses propres mots interdits`);
}

count('Les Trois Coups', 'cartes', MIMES.length, 300);
duplicates('Les Trois Coups', MIMES.map((c) => c.text));
lookalikes('Les Trois Coups', MIMES.map((c) => c.text), 0.8);

for (const [kind, name] of [['action', 'actions'], ['verite', 'vérités']] as const) {
  const texts = AV.filter((c) => c.kind === kind).map((c) => c.text);
  count('Tourne-Minuit', name, texts.length, 150);
  duplicates('Tourne-Minuit', texts);
  lookalikes('Tourne-Minuit', texts);
}
count("L'Île Jamais", 'cartes', NEVER.length, 250);
duplicates("L'Île Jamais", NEVER.map((c) => c.text));
lookalikes("L'Île Jamais", NEVER.map((c) => c.text));

for (const [game, what, n, min] of rows) console.log(`${n >= min ? 'ok ' : 'NON'} ${game.padEnd(17)} ${String(n).padStart(4)} ${what} (minimum ${min})`);
console.log(errors.length ? `\n${errors.length} problème(s) :\n${errors.map((e) => `- ${e}`).join('\n')}` : '\nAucun doublon, aucune carte mal formée.');
process.exitCode = errors.length ? 1 : 0;
