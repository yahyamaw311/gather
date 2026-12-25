/** Contrôle tous les assets : sons de chaque jeu, images fournies, icônes, police et registre. `npm run assets` */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';

const root = resolve(__dirname, '..');
const read = (p: string) => readFileSync(join(root, p), 'utf8');
const errors: string[] = [];
const notes: string[] = [];
function files(dir: string): string[] {
  return readdirSync(join(root, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
}
const code = files('src').filter((f) => /\.tsx?$/.test(f));

// 1. Tout fichier demandé par le code existe.
const required = new Set<string>();
for (const f of code) for (const m of read(f).matchAll(/require\('(\.{1,2}\/[^']+\.(?:wav|png|webp|jpg|jpeg|ttf|json))'\)/g)) {
  const path = relative(root, resolve(root, dirname(f), m[1]!)).replaceAll('\\', '/');
  required.add(path);
  if (!existsSync(join(root, path))) errors.push(`${f} demande ${path}, qui n'existe pas`);
}

// 2. Chaque jeu a sa banque de sons, avec des fichiers valides et tous différents.
const NEEDED = ['ambience', 'tap', 'reveal', 'tick', 'good', 'error', 'victory'];
const games = readdirSync(join(root, 'src/games'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
const registry = read('src/games/registry.ts');
const hashes = new Map<string, string>();
let sounds = 0;
for (const game of games) {
  if (!registry.includes(`'./${game}'`)) errors.push(`${game} n'est pas dans le registre des jeux`);
  const bank = read(`src/games/${game}/sounds.ts`);
  for (const name of NEEDED) if (!new RegExp(`\\b${name}: require`).test(bank)) errors.push(`${game} : son « ${name} » absent`);
}
for (const f of files('src').concat(files('assets')).filter((p) => p.endsWith('.wav'))) {
  sounds++;
  const data = readFileSync(join(root, f));
  if (data.toString('latin1', 0, 4) !== 'RIFF' || data.toString('latin1', 8, 12) !== 'WAVE') { errors.push(`${f} : ce n'est pas un WAV`); continue; }
  const rate = data.readUInt32LE(28);
  const seconds = (data.length - 44) / rate;
  let peak = 0;
  for (let i = 44; i + 1 < data.length; i += 2) peak = Math.max(peak, Math.abs(data.readInt16LE(i)));
  if (peak < 1500) errors.push(`${f} : son presque muet`);
  if (peak >= 32767) errors.push(`${f} : son saturé`);
  if (f.endsWith('/ambience.wav') && seconds < 8) errors.push(`${f} : ambiance trop courte (${seconds.toFixed(1)} s)`);
  const hash = createHash('sha1').update(data).digest('hex');
  if (hashes.has(hash)) errors.push(`${f} est identique à ${hashes.get(hash)}`);
  hashes.set(hash, f);
  if (!required.has(f)) errors.push(`${f} n'est utilisé nulle part`);
}

// 3. Emplacements d'images : registre, code et documentation d'accord.
const registryFile = read('src/assets/images.ts');
const slots = [...registryFile.slice(0, registryFile.indexOf('] as const')).matchAll(/'([a-z-]+(?:\.[a-z-]+)+)'/g)].map((m) => m[1]!).filter((s, i, l) => l.indexOf(s) === i);
const doc = new Map([...read('IMAGES_A_GENERER.md').matchAll(/### `([^`]+)`\n\n- Fichier : `([^`]+)`\n- Emplacement : .+\n- Dimensions : (\d+) × (\d+) px\n- Transparence : (oui|non)/g)].map((m) => [m[1]!, { file: m[2]!, w: Number(m[3]), h: Number(m[4]), alpha: m[5] === 'oui' }]));
// Les deux registres nomment tous les emplacements : les lire ici rendrait ce contrôle muet.
const registries = ['src/assets/images.ts', 'src/assets/images-par-style.ts'];
const all = code.filter((f) => !registries.includes(f)).map(read).join('\n');
for (const s of slots) {
  if (!doc.has(s)) errors.push(`${s} n'est pas décrit dans IMAGES_A_GENERER.md`);
  const dynamic = s.startsWith('card.') || s.startsWith('espion.lieu.');
  if (!dynamic && !all.includes(`'${s}'`) && !all.includes(`"${s}"`)) errors.push(`${s} n'est branché dans aucun écran`);
}
for (const s of doc.keys()) if (!slots.includes(s)) errors.push(`IMAGES_A_GENERER.md décrit ${s}, absent du registre`);

/** Largeur, hauteur et transparence d'un WebP ou d'un PNG. */
function measure(path: string): { w: number; h: number; alpha: boolean } | null {
  const b = readFileSync(join(root, path));
  if (b.toString('latin1', 1, 4) === 'PNG') return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), alpha: b[25] === 6 || b[25] === 4 };
  if (b.toString('latin1', 8, 12) !== 'WEBP') return null;
  const kind = b.toString('latin1', 12, 16);
  if (kind === 'VP8X') return { w: b.readUIntLE(24, 3) + 1, h: b.readUIntLE(27, 3) + 1, alpha: (b[20]! & 0x10) !== 0 };
  if (kind === 'VP8L') { const n = b.readUInt32LE(21); return { w: (n & 0x3fff) + 1, h: ((n >> 14) & 0x3fff) + 1, alpha: ((n >> 28) & 1) === 1 }; }
  return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff, alpha: false };
}
const byStyle = read('src/assets/images-par-style.ts');
const styles = [.../ART_STYLES = \[([^\]]+)\]/.exec(byStyle)![1]!.matchAll(/'([^']+)'/g)].map((m) => m[1]!);
const blocks = new Map([...byStyle.matchAll(/^ {2}([a-z]+): \{\n([\s\S]*?)^ {2}\},/gm)].map((m) => [m[1]!, m[2]!]));
const supplied = new Map<string, string>();
for (const style of styles) {
  const lines = [...(blocks.get(style) ?? '').matchAll(/^\s*'([^']+)':\s*require\('([^']+)'\)/gm)].map((m) => [m[1]!, m[2]!] as const);
  for (const s of slots) if (!lines.some(([slot]) => slot === s)) notes.push(`${s} n'a pas d'image en style ${style} ; l'illustration du code sera utilisée`);
  for (const [slot, source] of lines) {
    const spec = doc.get(slot);
    const path = relative(root, resolve(root, 'src/assets', source)).replaceAll('\\', '/');
    if (!spec) { errors.push(`images-par-style.ts : emplacement inconnu ${slot}`); continue; }
    if (path !== `assets/images/${style}/${spec.file}`) errors.push(`${slot}, style ${style} : ${path} au lieu de assets/images/${style}/${spec.file}`);
    if (!existsSync(join(root, path))) continue;
    const size = measure(path);
    if (!size) { errors.push(`${path} : format non reconnu, utilise WebP ou PNG`); continue; }
    const off = Math.abs(size.w / size.h / (spec.w / spec.h) - 1);
    if (off > 0.02) errors.push(`${path} : ${size.w} × ${size.h}, proportion différente de ${spec.w} × ${spec.h}`);
    if (spec.alpha && !size.alpha) errors.push(`${path} : le fond doit être transparent`);
    const kb = statSync(join(root, path)).size / 1024;
    if (kb > 600) notes.push(`${path} : ${Math.round(kb)} Ko, à compresser`);
  }
  supplied.set(style, `${lines.length} en ${style}`);
}
if (existsSync(join(root, 'assets/images'))) for (const f of files('assets/images')) if (['.webp', '.png', '.jpg'].includes(extname(f)) && !required.has(f)) notes.push(`${f} est présent, mais n'a pas de ligne dans src/assets/images-par-style.ts`);

// 4. Icônes de l'app.
for (const m of read('app.json').matchAll(/"\.\/(assets\/[^"]+)"/g)) if (!existsSync(join(root, m[1]!))) errors.push(`app.json demande ${m[1]}, qui n'existe pas`);

console.log(`${games.length} jeux, ${sounds} sons, ${slots.length} emplacements d'image : ${[...supplied.values()].join(', ')}.`);
if (notes.length) console.log(`\nÀ savoir :\n${notes.map((n) => `- ${n}`).join('\n')}`);
console.log(errors.length ? `\n${errors.length} problème(s) :\n${errors.map((e) => `- ${e}`).join('\n')}` : '\nAucun asset manquant.');
process.exitCode = errors.length ? 1 : 0;
