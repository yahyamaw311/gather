import { has, launch, phone, settle, shot, tap, tid } from './lib.mjs';

/** Le robot joue tous les tours : trouvé, trouvé, BZZT, passe, puis le temps s'écoule. */
async function play(b, { name, group, teamCount = 2, rounds = 2, passes = 3, width = 390, height = 844, shots = false, resumeTest = false, seconds = 45, buzz = 1, tie = false }) {
  const setup = JSON.stringify({ options: { seconds, passes, rounds, teams: [], teamCount }, excluded: [] });
  const { page, errors, context } = await phone(b, { group, width, height, path: '/jeu/interdits', clock: true, storage: { 'gather/setup/interdits': setup } });
  const once = new Set();
  const s = async (n, ms = 250) => { if (shots && !once.has(n)) { once.add(n); await settle(page); await page.waitForTimeout(ms); await shot(page, `${name}-${n}`); } };
  await tid(page, 'play').waitFor({ timeout: 25000 }); await page.waitForTimeout(900); await s('titre');
  await tap(page, 'rules'); await page.waitForTimeout(500); await s('regles'); await tap(page, 'rules-close'); await page.waitForTimeout(300);
  await tap(page, 'play'); await tid(page, 'start').waitFor(); await page.waitForTimeout(250); await s('equipes');
  await tap(page, 'shuffle');
  await tap(page, 'start', { wait: 300 });
  const word = () => tid(page, 'word').last().textContent();
  const answer = async (id) => { await page.clock.fastForward(700); await page.waitForTimeout(30); await tap(page, id, { wait: 40 }); await page.waitForTimeout(60); };
  const seen = new Set();
  const scores = Array(teamCount).fill(0);
  const turn = async (t, plan) => {
    await tid(page, 'go').waitFor(); await page.waitForTimeout(200); await s('pret', 500); await tap(page, 'go'); await tid(page, 'word').waitFor(); await settle(page);
    let good = 0; let bad = 0; let passed = 0;
    for (const id of plan) {
      const w = await word();
      if (seen.has(w)) throw new Error(`mot répété : ${w}`);
      seen.add(w); await s('carte', 260);
      if (id === 'found') good++; else if (id === 'buzz') bad++; else passed++;
      await answer(id);
      if (shots && !once.has(`fx-${id}`)) { once.add(`fx-${id}`); await page.waitForTimeout(140); await shot(page, `${name}-fx-${id}`); }
    }
    if (passed === passes) { const w = await word(); await answer('pass'); if ((await word()) !== w) throw new Error('passe de trop acceptée'); }
    if (resumeTest && t === 0) {
      const before = await word();
      await page.reload(); await tap(page, 'resume', { timeout: 25000, wait: 300 }); await tid(page, 'unpause').waitFor(); await settle(page);
      if (await tid(page, 'word').count()) throw new Error('carte visible à la reprise');
      await s('pause'); await tap(page, 'unpause'); await tid(page, 'word').waitFor();
      if ((await word()) !== before) throw new Error('carte changée à la reprise');
      await tap(page, 'rules'); await page.waitForTimeout(400); await tap(page, 'rules-close'); await page.waitForTimeout(300); await tid(page, 'word').waitFor();
    }
    for (let k = 0; k < 140 && !(await tid(page, 'gain').count()); k++) { await page.clock.fastForward(1000); await page.waitForTimeout(12); if (k === seconds - 12) await s('fin-temps', 80); }
    await tid(page, 'gain').waitFor(); await page.waitForTimeout(300); await s('bilan', 400);
    const gain = Number(await tid(page, 'gain').first().innerText()); const foe = Number(await tid(page, 'gain-foe').first().innerText());
    if (gain !== good || foe !== bad) throw new Error(`gains ${gain}/${foe} au lieu de ${good}/${bad}`);
    if (t === 0) {
      const seq = [];
      for (let i = 0; i < 3; i++) { await page.clock.fastForward(300); await tap(page, 'card'); await page.waitForTimeout(90); seq.push(`${await tid(page, 'gain').first().innerText()}/${await tid(page, 'gain-foe').first().innerText()}`); }
      const want = [`+${good - 1}/+${bad + 1}`, `+${good - 1}/+${bad}`, `+${good}/+${bad}`];
      if (seq.join() !== want.join()) throw new Error(`corrections ${seq.join(' ')} au lieu de ${want.join(' ')}`);
    }
    scores[t % teamCount] += good; scores[(t + 1) % teamCount] += bad;
    await tap(page, 'next');
  };
  const plans = [['found', 'found', ...Array(buzz).fill('buzz'), ...Array(passes).fill('pass')], ['found', 'pass'], ['found', 'found', 'found'], ['buzz']];
  for (let t = 0; t < teamCount * rounds; t++) await turn(t, tie ? ['found', 'found'] : plans[t % plans.length]);
  await tid(page, 'winner').waitFor(); await s('fin', 700);
  if (tie) {
    if (!(await has(page, 'extra'))) throw new Error('égalité sans départage');
    await tap(page, 'extra'); await turn(0, ['found', 'found', 'found']); await turn(1, ['found']); await tid(page, 'winner').waitFor(); await s('departage', 700);
    if (await has(page, 'extra')) throw new Error('départage proposé sans égalité');
  } else if (await has(page, 'extra')) { const m = Math.max(...scores); if (scores.filter((x) => x === m).length < 2) throw new Error('égalité annoncée à tort'); }
  console.log(`${name} : ${group} joueurs, ${teamCount} équipes × ${rounds}, scores ${scores.join('-')} → ${(await tid(page, 'winner').first().innerText()).replace(/\n/g, ' ')}`);
  await tap(page, 'replay'); await tid(page, 'go').waitFor(); await tap(page, 'quit'); await page.waitForTimeout(350); await s('quitter');
  await tap(page, 'quit-yes'); await tid(page, 'open-players').waitFor();
  if (errors.length) throw new Error(`erreurs console : ${JSON.stringify(errors.slice(0, 3))}`);
  await context.close();
}
const only = process.argv[2];
const b = await launch();
const games = [
  { name: 'bz4', group: 4, shots: true, resumeTest: true },
  { name: 'bz9', group: 9, teamCount: 4, rounds: 2, passes: 1, width: 360, height: 640, shots: true },
  { name: 'bz7', group: 7, teamCount: 3, passes: 5, tie: false, buzz: 2 },
  { name: 'bzx', group: 5, tie: true, shots: true },
];
const results = await Promise.allSettled(games.filter((g) => !only || g.name === only).map((g) => play(b, g)));
await b.close();
results.forEach((r) => r.status === 'rejected' && console.log('ÉCHEC', String(r.reason).slice(0, 700)));
process.exit(results.some((r) => r.status === 'rejected') ? 1 : 0);
