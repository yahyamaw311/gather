import { has, launch, phone, settle, shot, tap, tid } from './lib.mjs';

/** Le robot joue tous les passages avec les boutons : la moitié trouvés, le reste passés. */
async function play(b, { name, group, rounds = 1, width = 390, height = 844, shots = false, resumeTest = false, categories = [], seconds = 60 }) {
  const setup = JSON.stringify({ options: { seconds, rounds, categories }, excluded: [] });
  const { page, errors, context } = await phone(b, { group, width, height, path: '/jeu/front', clock: true, storage: { 'gather/setup/front': setup } });
  const once = new Set();
  const s = async (n, ms = 250) => { if (shots && !once.has(n)) { once.add(n); await settle(page); await page.waitForTimeout(ms); await shot(page, `${name}-${n}`); } };
  await tid(page, 'play').waitFor({ timeout: 25000 }); await page.waitForTimeout(900); await s('titre');
  await tap(page, 'rules'); await page.waitForTimeout(500); await s('regles'); await tap(page, 'rules-close'); await page.waitForTimeout(300);
  await tap(page, 'play'); await tid(page, 'start').waitFor(); await s('reglages');
  await tap(page, 'start', { wait: 300 });
  const countdown = async () => { await tid(page, 'countdown').waitFor(); if (await tid(page, 'word').count()) throw new Error('mot visible pendant le décompte'); await settle(page); await s('sur-le-front'); await page.clock.fastForward(1050); await page.waitForTimeout(40); await s('decompte', 200); for (let i = 0; i < 4 && (await tid(page, 'countdown').count()); i++) { await page.clock.fastForward(1050); await page.waitForTimeout(40); } await tid(page, 'word').waitFor(); };
  const word = () => tid(page, 'word').last().textContent();
  const seen = new Set();
  let total = 0;
  for (let t = 0; t < group * rounds; t++) {
    await tid(page, 'go').waitFor(); await s('pret'); await tap(page, 'go'); await countdown();
    let good = 0;
    for (let i = 0; i < 6; i++) {
      const w = await word();
      if (seen.has(w)) throw new Error(`mot répété : ${w}`);
      seen.add(w); if (i === 0) await s('mot', 60);
      const ok = i % 2 === 0; if (ok) good++;
      await page.clock.fastForward(400); await tap(page, ok ? 'found' : 'pass', { wait: 20 });
      if (i < 2 && shots && !once.has(`flash${i}`)) { once.add(`flash${i}`); await page.waitForTimeout(150); await shot(page, `${name}-flash${i}`); }
    }
    if (resumeTest && t === 0) {
      const before = await word();
      await page.reload(); await tap(page, 'resume', { timeout: 25000, wait: 300 }); await tid(page, 'unpause').waitFor(); await settle(page);
      if (await tid(page, 'word').count()) throw new Error('mot visible à la reprise');
      await s('coupure'); await tap(page, 'unpause'); await countdown();
      if ((await word()) === before) throw new Error('le mot vu n’a pas été remplacé');
      await tap(page, 'rules'); await page.waitForTimeout(400); await s('regles-scene'); await tap(page, 'rules-close'); await page.waitForTimeout(300); await tap(page, 'unpause'); await countdown();
    }
    for (let k = 0; k < 120 && !(await tid(page, 'score').count()); k++) { await page.clock.fastForward(k < 11 ? 4000 : 1000); await page.waitForTimeout(12); if (k === 12 && (await tid(page, 'word').count())) await s('fin-temps', 80); }
    await tid(page, 'score').waitFor(); await settle(page); await s('bilan');
    const score = Number(await tid(page, 'score').first().innerText());
    if (score !== good) throw new Error(`score ${score} au lieu de ${good}`);
    if (t === 0) { await tap(page, 'card'); await page.waitForTimeout(80); if (Number(await tid(page, 'score').first().innerText()) !== good - 1) throw new Error('correction sans effet'); await page.clock.fastForward(300); await tap(page, 'card'); await page.waitForTimeout(80); }
    total += score; await tap(page, 'next');
  }
  await tid(page, 'winner').waitFor(); await s('palmares', 900);
  console.log(`${name} : ${group} joueurs × ${rounds}, ${total} mots → ${await tid(page, 'winner').first().innerText()}`);
  await tap(page, 'replay'); await tid(page, 'go').waitFor(); await tap(page, 'quit'); await page.waitForTimeout(350); await s('quitter');
  await tap(page, 'quit-yes'); await tid(page, 'open-players').waitFor();
  if (errors.length) throw new Error(`erreurs console : ${JSON.stringify(errors.slice(0, 3))}`);
  await context.close();
}
const b = await launch();
const results = await Promise.allSettled([
  play(b, { name: 'ta4', group: 4, shots: true, resumeTest: true }),
  play(b, { name: 'ta2', group: 2, rounds: 2, width: 360, height: 640, shots: true, categories: ['actions'], seconds: 45 }),
  // Fenêtre déjà tournée par le système : aucune rotation de notre part.
  play(b, { name: 'ta3', group: 3, width: 844, height: 390, shots: true }),
]);
await b.close();
results.forEach((r) => r.status === 'rejected' && console.log('ÉCHEC', String(r.reason).slice(0, 700)));
process.exit(results.some((r) => r.status === 'rejected') ? 1 : 0);
