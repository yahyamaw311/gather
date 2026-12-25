import { launch, phone, settle, shot, tap, tid } from './lib.mjs';
const NAMES = ['Alice', 'Bruno', 'Chloé', 'David', 'Emma', 'Farid', 'Gaëlle', 'Hugo', 'Inès', 'Jules', 'Karim', 'Léa', 'Malik', 'Nora', 'Omar', 'Pia'];

/** `plan(t, enJeu)` : prénoms qui avouent à la carte t. */
async function play(b, { name, group, options, plan, width = 390, height = 844, shots = false, resumeTest = false, mine = false }) {
  const setup = JSON.stringify({ options: { level: 'famille', mode: 'vies', lives: 3, cards: 15, custom: true, ...options }, excluded: [] });
  const { page, errors, context } = await phone(b, { group, width, height, path: '/jeu/jamais', clock: true, storage: { 'gather/setup/jamais': setup } });
  const lives = options?.mode !== 'points'; const max = options?.lives ?? 3;
  const once = new Set();
  const s = async (n, ms = 250) => { if (shots && !once.has(n)) { once.add(n); await settle(page); await page.waitForTimeout(ms); await shot(page, `${name}-${n}`); } };
  await tid(page, 'play').waitFor({ timeout: 25000 }); await page.waitForTimeout(900); await s('titre');
  await tap(page, 'rules'); await page.waitForTimeout(600); await s('regles'); await tap(page, 'rules-close'); await page.waitForTimeout(300);
  await tap(page, 'play'); await tid(page, 'start').waitFor(); await page.waitForTimeout(200); await s('reglages');
  if (mine) {
    await tap(page, 'edit'); await tid(page, 'custom-input').waitFor(); await settle(page); await s('vide');
    for (const text of ['Je n’ai jamais mangé un homard.', 'mangé un HOMARD', 'dansé avec un homard']) { await tid(page, 'custom-input').fill(text); await page.clock.fastForward(300); await tap(page, 'custom-add'); await page.waitForTimeout(80); }
    const n = await tid(page, 'custom-remove').count(); if (n !== 2) throw new Error(`${n} cartes personnelles au lieu de 2`);
    await s('cartes'); await tap(page, 'custom-done'); await tid(page, 'start').waitFor();
  }
  await tap(page, 'start', { wait: 300 });
  const score = Object.fromEntries(NAMES.slice(0, group).map((n) => [n, lives ? max : 0]));
  const seen = new Set(); let own = 0; let count = 0; let falls = 0;
  const text = async () => (await tid(page, 'card-text').last().innerText()).trim();
  const amount = async (n) => Number(/(\d+) (noix|point)/.exec(await tid(page, `who-${n}`).getAttribute('aria-label'))[1]);
  const gone = async (before) => { for (let i = 0; i < 40; i++) { await page.clock.runFor(60); await page.waitForTimeout(8); if (!(await tid(page, 'card-text').count()) || (await text()) !== before) return; } throw new Error('la carte n’est pas partie'); };
  const swipe = async (dx) => { const box = await tid(page, 'swipe').boundingBox(); const x = box.x + box.width / 2; const y = box.y + 26; await page.mouse.move(x, y); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(x + (dx * i) / 8, y + i); await page.clock.runFor(16); if (i === 6 && dx > 0) { if (shots && !once.has('balaye')) { once.add('balaye'); await page.waitForTimeout(80); await shot(page, `${name}-balaye`); } } } await page.mouse.up(); };
  for (let t = 0; t < 80 && !(await tid(page, 'winner').count()); t++) {
    await tid(page, 'card-text').waitFor(); await settle(page); await page.waitForTimeout(60);
    const now = await text(); if (seen.has(now)) throw new Error(`carte répétée : ${now}`); seen.add(now); if (/homard/i.test(now)) own++;
    const alive = lives ? NAMES.slice(0, group).filter((n) => score[n] > 0) : NAMES.slice(0, group);
    for (const n of alive) if ((await amount(n)) !== score[n]) throw new Error(`${n} : ${await amount(n)} au lieu de ${score[n]}`);
    if (t === 0) await s('carte', 350);
    if (t === 1) {
      // Un petit déplacement ne suffit pas ; un vrai geste vers la gauche saute la carte.
      await swipe(-34); await page.clock.runFor(600); await page.waitForTimeout(40); if ((await text()) !== now) throw new Error('un petit geste a changé la carte');
      await swipe(-240); await gone(now); continue;
    }
    if (resumeTest && t === 3) { await page.reload(); await tap(page, 'resume', { timeout: 25000, wait: 300 }); await tid(page, 'card-text').waitFor(); await settle(page); if ((await text()) !== now) throw new Error('carte perdue à la reprise'); }
    const who = plan(t, alive);
    for (const n of who) { await page.clock.fastForward(60); await tap(page, `who-${n}`, { wait: 10 }); }
    await s('aveux', 200);
    if (t === 2 && shots) { await tap(page, 'story'); await page.waitForTimeout(80); }
    if (t % 2 === 0) await swipe(250); else await tap(page, 'next');
    await gone(now); count++;
    for (const n of who) score[n] += lives ? -1 : 1;
    const down = lives ? who.filter((n) => score[n] === 0) : [];
    if (down.length) {
      await tid(page, 'go-on').waitFor(); await s('plouf', 500); falls++;
      if (falls === 1) { await tap(page, 'undo'); await tid(page, 'card-text').waitFor(); await settle(page); if ((await text()) !== now) throw new Error('annulation : mauvaise carte'); for (const n of who) score[n]++; count--; seen.delete(now); if (/homard/i.test(now)) own--; continue; }
      await tap(page, 'go-on'); await page.waitForTimeout(60); await settle(page);
    }
  }
  await tid(page, 'winner').waitFor(); await s('fin', 900);
  if (!lives && count !== (options.cards ?? 15)) throw new Error(`${count} cartes jouées`);
  console.log(`${name} : ${group} personnes, ${lives ? 'noix' : 'points'}, ${count} cartes (${own} du groupe) → ${(await tid(page, 'winner').innerText()).replace(/\n/g, ' ')} [${Object.values(score).join(' ')}]`);
  await tap(page, 'replay'); await tid(page, 'card-text').waitFor(); await tap(page, 'quit'); await page.waitForTimeout(350); await s('quitter');
  await tap(page, 'quit-yes'); await tid(page, 'open-players').waitFor();
  if (errors.length) throw new Error(`erreurs console : ${JSON.stringify(errors.slice(0, 3))}`);
  await context.close();
}
const only = process.argv[2];
const b = await launch();
const games = [
  { name: 'ij5', group: 5, shots: true, resumeTest: true, mine: true, plan: (t, a) => a.filter((_, i) => i < a.length - 1 && (i + t) % 2 === 0) },
  { name: 'ij16', group: 16, options: { mode: 'points', level: 'amis', cards: 15 }, width: 360, height: 640, shots: true, plan: (t, a) => a.filter((_, i) => (i * 7 + t) % 5 === 0) },
  { name: 'ij3', group: 3, options: { level: 'audacieux' }, plan: (_, a) => a },
];
const results = await Promise.allSettled(games.filter((g) => !only || g.name === only).map((g) => play(b, g)));
await b.close();
results.forEach((r) => r.status === 'rejected' && console.log('ÉCHEC', String(r.reason).slice(0, 700)));
process.exit(results.some((r) => r.status === 'rejected') ? 1 : 0);
