import { launch, phone, settle, shot, tap, tid } from './lib.mjs';

async function play(b, { name, group, level = 'famille', draw = 'bouteille', turns = 12, width = 390, height = 844, shots = false, resumeTest = false, mine = false, flick = false }) {
  const setup = JSON.stringify({ options: { level, draw, turns, custom: true }, excluded: [] });
  const { page, errors, context } = await phone(b, { group, width, height, path: '/jeu/action-verite', clock: true, storage: { 'gather/setup/action-verite': setup } });
  const once = new Set();
  const s = async (n, ms = 250) => { if (shots && !once.has(n)) { once.add(n); await settle(page); await page.waitForTimeout(ms); await shot(page, `${name}-${n}`); } };
  await tid(page, 'play').waitFor({ timeout: 25000 }); await page.waitForTimeout(900); await s('titre');
  await tap(page, 'rules'); await page.waitForTimeout(600); await s('regles'); await tap(page, 'rules-close'); await page.waitForTimeout(300);
  await tap(page, 'play'); await tid(page, 'start').waitFor(); await page.waitForTimeout(200); await s('reglages');
  if (mine) {
    await tap(page, 'edit'); await tid(page, 'custom-input').waitFor(); await settle(page); await s('vide');
    for (const [kind, text] of [['action', 'Danse comme un homard.'], ['verite', 'Quel est ton fromage préféré ?'], ['action', 'danse  comme un HOMARD']]) {
      await page.clock.fastForward(300); await tap(page, `kind-${kind}`); await tid(page, 'custom-input').fill(text); await page.clock.fastForward(300); await tap(page, 'custom-add'); await page.waitForTimeout(80);
    }
    const n = await tid(page, 'custom-remove').count(); if (n !== 2) throw new Error(`${n} cartes personnelles au lieu de 2`);
    await s('cartes'); await tap(page, 'custom-done'); await tid(page, 'start').waitFor();
  }
  await tap(page, 'start', { wait: 300 });
  const texts = new Set(); const people = new Set(); let own = 0; let passed = 0;
  for (let t = 0; t < turns; t++) {
    await tid(page, 'spin').waitFor(); await settle(page); await page.waitForTimeout(100); await s('cercle', 300); if (t === turns - 1) await s('minuit-moins-une', 300);
    if (flick && t % 2 === 0) {
      // Un vrai geste : le doigt accroche le bord de la table et lance.
      await page.mouse.move(width / 2 + 90, height * 0.4); await page.mouse.down();
      for (let i = 1; i <= 7; i++) { await page.mouse.move(width / 2 + 90 - i, height * 0.4 + i * 14); await page.clock.runFor(16); }
      await page.mouse.up(); await page.waitForTimeout(40);
      if (await tid(page, 'spin').isEnabled()) throw new Error('le geste n’a pas lancé la bouteille');
    } else await tap(page, 'spin');
    await page.waitForTimeout(40);
    if (shots && !once.has('rotation')) { once.add('rotation'); await page.clock.runFor(400); await shot(page, `${name}-rotation`); }
    for (let i = 0; i < 40 && !(await tid(page, 'chosen').count()); i++) { await page.clock.runFor(250); await page.waitForTimeout(8); }
    await tid(page, 'chosen').waitFor(); const who = (await tid(page, 'chosen').innerText()).trim(); people.add(who);
    if (shots && !once.has('designe')) { once.add('designe'); await page.waitForTimeout(350); await shot(page, `${name}-designe`); }
    for (let i = 0; i < 20 && !(await tid(page, 'choose-action').count()); i++) { await page.clock.fastForward(300); await page.waitForTimeout(12); }
    await tid(page, 'choose-action').waitFor(); await settle(page); await page.waitForTimeout(120); await s('choix', 350);
    if (!(await page.getByRole('heading', { name: who }).count())) throw new Error(`${who} désigné, mais pas affiché`);
    if (t === 3) { await tap(page, 'pass'); passed++; continue; }
    await tap(page, ['choose-action', 'choose-verite', 'choose-any'][t % 3]); await tid(page, 'card-text').waitFor(); await page.waitForTimeout(120); await s(t % 3 === 1 ? 'verite' : 'action', 400);
    const read = async () => { const x = (await tid(page, 'card-text').last().innerText()).trim(); if (/[{}]|undefined/.test(x)) throw new Error(`carte mal remplie : ${x}`); if (texts.has(x)) throw new Error(`carte répétée : ${x}`); texts.add(x); if (/homard|fromage/.test(x)) own++; return x; };
    const first = await read();
    if (resumeTest && t === 1) { await page.reload(); await tap(page, 'resume', { timeout: 25000, wait: 300 }); await tid(page, 'card-text').waitFor(); if ((await tid(page, 'card-text').last().innerText()).trim() !== first) throw new Error('carte perdue à la reprise'); await settle(page); }
    if (await tid(page, 'timer').count()) { await tap(page, 'timer'); await page.waitForTimeout(60); await s('chrono'); await page.clock.runFor(1200); }
    if (t % 4 === 2) { await tap(page, 'other'); await page.waitForTimeout(150); await read(); if (await tid(page, 'other').isEnabled()) throw new Error('deuxième échange permis'); }
    if (t === 5) { await tap(page, 'pass'); passed++; } else await tap(page, 'done');
  }
  await tid(page, 'winner').waitFor(); await s('fin', 1200);
  console.log(`${name} : ${group} personnes, ${level}, ${draw}, ${texts.size} cartes (${own} du groupe), ${passed} passes, ${people.size} personnes désignées`);
  await tap(page, 'replay'); await tid(page, 'spin').waitFor(); await tap(page, 'quit'); await page.waitForTimeout(350); await s('quitter');
  await tap(page, 'quit-yes'); await tid(page, 'open-players').waitFor();
  if (errors.length) throw new Error(`erreurs console : ${JSON.stringify(errors.slice(0, 3))}`);
  await context.close();
}
const only = process.argv[2];
const b = await launch();
const games = [
  { name: 'av5', group: 5, shots: true, resumeTest: true, mine: true, flick: true },
  { name: 'av14', group: 14, level: 'amis', draw: 'hasard', width: 360, height: 640, shots: true },
  { name: 'av2', group: 2, level: 'audacieux', turns: 20 },
];
const results = await Promise.allSettled(games.filter((g) => !only || g.name === only).map((g) => play(b, g)));
await b.close();
results.forEach((r) => r.status === 'rejected' && console.log('ÉCHEC', String(r.reason).slice(0, 700)));
process.exit(results.some((r) => r.status === 'rejected') ? 1 : 0);
