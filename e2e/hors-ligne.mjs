// Charge l'accueil, coupe le réseau, puis ouvre les neuf jeux et lance une partie de chacun.
import { launch, phone, shot, tid, tap } from './lib.mjs';
const IDS = ['imposteur', 'loup-garou', 'undercover', 'espion', 'front', 'interdits', 'mimes', 'action-verite', 'jamais'];
const b = await launch(); let bad = 0;
const { page, context, errors } = await phone(b, { group: 6 });
await tid(page, `card-${IDS[0]}`).waitFor({ timeout: 30000 }); await page.waitForTimeout(2500);
const outside = new Set(); page.on('request', (r) => { const u = new URL(r.url()); if (!/^(localhost|127\.0\.0\.1)$/.test(u.hostname) && u.protocol.startsWith('http')) outside.add(u.origin); });
await context.setOffline(true);
for (const id of IDS) {
  try {
    await tid(page, `card-${id}`).evaluate((e) => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(200); await tap(page, `card-${id}`);
    await tid(page, 'play').waitFor(); await page.waitForTimeout(500); await tap(page, 'play'); await tap(page, 'start');
    await tid(page, 'start').first().waitFor({ state: 'detached' }); await page.waitForTimeout(900); await tap(page, 'quit'); await tap(page, 'quit-yes', { wait: 350 }); await tid(page, 'open-players').waitFor(); await page.waitForTimeout(800);
  } catch (e) { bad++; console.log(id, String(e).slice(0, 160)); await shot(page, `echec-hors-ligne-${id}`); break; }
}
if (errors.length) { bad++; console.log(errors.slice(0, 3)); }
console.log(bad ? 'ÉCHEC' : `ok : ${IDS.length} jeux lancés sans réseau`, outside.size ? [...outside] : '(aucune adresse extérieure appelée)');
await b.close(); process.exit(bad ? 1 : 0);
