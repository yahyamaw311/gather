import { fold } from '@/hub/filter';

const ARTICLES = /^(le|la|les|l|un|une|des|du|de|d)\s+/;

function normal(text: string): string {
  let t = fold(text);
  while (ARTICLES.test(t)) t = t.replace(ARTICLES, '');
  return t;
}

function distance(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(prev[j]! + 1, row[j - 1]! + 1, prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = row;
  }
  return prev[b.length]!;
}

/** Compare une réponse tapée au mot secret : accents, articles, pluriel et une faute de frappe sont pardonnés. */
export function sameWord(answer: string, secret: string): boolean {
  const a = normal(answer).replace(/ /g, '');
  const b = normal(secret).replace(/ /g, '');
  if (!a || !b) return false;
  if (a === b || a.replace(/[sx]$/, '') === b.replace(/[sx]$/, '')) return true;
  const allowed = b.length >= 9 ? 2 : b.length >= 5 ? 1 : 0;
  return distance(a, b) <= allowed;
}
