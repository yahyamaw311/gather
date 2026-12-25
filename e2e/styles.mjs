// Les deux styles d'images : choix dans les réglages, effet immédiat, mémoire après fermeture, puis accueil et neuf écrans-titres.
import { launch, phone, tid, tap, shot } from './lib.mjs';
const IDS = ['imposteur', 'loup-garou', 'undercover', 'espion', 'front', 'interdits', 'mimes', 'action-verite', 'jamais'];
const STYLES = ['pellicule', 'serigraphie'];
const b = await launch(); const bad = [];
const saved = (artStyle) => ({ 'gather/settings': JSON.stringify({ state: { music: false, ...(artStyle ? { artStyle } : {}) }, version: 1 }) });
/** Styles des images réellement affichées dans la page. */
const shown = (page) => page.evaluate(() => [...new Set([...document.querySelectorAll('img')].filter((i) => Number(getComputedStyle(i).opacity) > 0.02).map((i) => /(pellicule|serigraphie)/.exec(decodeURIComponent(i.currentSrc || i.src))?.[1]).filter(Boolean))].sort().join('+'));
const expect = (what, got, want) => { if (got !== want) bad.push(`${what} : ${got || 'rien'} au lieu de ${want}`); };

async function choice() {
  // Réglages enregistrés avant l'arrivée des styles : la clé manque.
  const { page, errors } = await phone(b, { storage: saved() });
  await tid(page, 'card-imposteur').waitFor({ timeout: 40000 }); await page.waitForTimeout(1500);
  expect('ancien réglage', await shown(page), 'pellicule');
  await tap(page, 'open-settings'); await tid(page, 'art-serigraphie').waitFor(); await page.waitForTimeout(900); await shot(page, 'reglages-pellicule');
  await tap(page, 'art-serigraphie'); await page.waitForTimeout(700); await shot(page, 'reglages-serigraphie');
  await tap(page, 'settings-close'); await page.waitForTimeout(900);
  expect('changement immédiat', await shown(page), 'serigraphie');
  await page.reload({ waitUntil: 'load' }); await tid(page, 'card-imposteur').waitFor({ timeout: 40000 }); await page.waitForTimeout(1500);
  expect('après fermeture', await shown(page), 'serigraphie');
  bad.push(...errors);
}
async function tour(style) {
  for (const group of [6, 14]) {
    const { page, context, errors } = await phone(b, { group, storage: saved(style) });
    await tid(page, 'card-imposteur').waitFor({ timeout: 40000 }); await page.waitForTimeout(1500); await shot(page, `${style}-accueil-${group}`);
    if (group === 6) for (const [i, id] of ['undercover', 'interdits', 'jamais'].entries()) { await tid(page, `card-${id}`).evaluate((e) => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(500); await shot(page, `${style}-accueil-bas${i}`); }
    bad.push(...errors); await context.close();
  }
  await Promise.all([IDS.slice(0, 5), IDS.slice(5)].map(async (ids) => {
    const { page, errors } = await phone(b, { group: 8, storage: saved(style) });
    await tid(page, 'card-imposteur').waitFor({ timeout: 40000 }); await page.waitForTimeout(800);
    for (const id of ids) {
      await tid(page, `card-${id}`).evaluate((e) => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(250); await tap(page, `card-${id}`);
      await tid(page, 'play').waitFor(); await page.waitForTimeout(1500); await shot(page, `${style}-${id}`); expect(`${id}, titre`, await shown(page).then((s) => s.includes(style) ? style : s), style);
      await tap(page, 'quit'); await tid(page, 'open-players').waitFor(); await page.waitForTimeout(700);
    }
    bad.push(...errors);
  }));
}
await Promise.all([choice(), ...STYLES.map(tour)].map((p) => p.catch((e) => bad.push(String(e).slice(0, 220)))));
console.log(bad.length ? `ÉCHEC\n${bad.slice(0, 8).join('\n')}` : 'ok : deux styles, changement immédiat et gardé en mémoire, 18 écrans-titres');
await b.close(); process.exit(bad.length ? 1 : 0);
