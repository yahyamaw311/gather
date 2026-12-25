import { has, launch, phone, settle, shot, tap, tid } from './lib.mjs';

/** Le robot joue les trois actes. `pace` : cartes trouvées par passage. */
async function play(b, { name, group, teamCount = 2, cards = 20, pace = 7, width = 390, height = 844, shots = false, resumeTest = false, tie = false }) {
  const setup = JSON.stringify({ options: { seconds: 30, cards, teams: [], teamCount }, excluded: [] });
  const { page, errors, context } = await phone(b, { group, width, height, path: '/jeu/mimes', clock: true, storage: { 'gather/setup/mimes': setup } });
  const once = new Set();
  const s = async (n, ms = 250) => { if (shots && !once.has(n)) { once.add(n); await settle(page); await page.waitForTimeout(ms); await shot(page, `${name}-${n}`); } };
  await tid(page, 'play').waitFor({ timeout: 25000 }); await page.waitForTimeout(1000); await s('titre');
  await tap(page, 'rules'); await page.waitForTimeout(600); await s('regles'); await tap(page, 'rules-close'); await page.waitForTimeout(300);
  await tap(page, 'play'); await tid(page, 'start').waitFor(); await page.waitForTimeout(250); await s('troupe');
  await tap(page, 'start', { wait: 300 });
  const word = () => tid(page, 'word').last().textContent();
  const deck = new Set();
  const total = Array(teamCount).fill(0);
  let turn = 0;
  /** Joue une pile de `size` cartes ; `order` : équipes qui jouent. */
  const act = async (n, size, order, quota) => {
    await tid(page, 'raise').waitFor(); await page.waitForTimeout(300); await s(`acte${n}`, 300); await tap(page, 'raise');
    let left = size; const seen = new Set();
    while (left > 0) {
      const team = order[turn % order.length]; turn++;
      await tid(page, 'go').waitFor(); await page.waitForTimeout(150); await s(`pret${n}`, 350); await tap(page, 'go'); await tid(page, 'word').waitFor(); await settle(page);
      let good = 0;
      const goal = Math.min(left, quota ? quota(team, left) : pace);
      if (left > 1) { const w = await word(); await s(`carte${n}`, 300); await page.clock.fastForward(500); await tap(page, 'pass', { wait: 30 }); await page.waitForTimeout(60); if ((await word()) === w) throw new Error('carte non passée'); }
      while (good < goal) {
        const w = await word();
        if (seen.has(w)) throw new Error(`carte déjà trouvée : ${w}`);
        seen.add(w); if (n === 0) deck.add(w); else if (n < 3 && !deck.has(w)) throw new Error(`carte étrangère à la pièce : ${w}`);
        await page.clock.fastForward(500); await tap(page, 'found', { wait: 30 }); good++; await page.waitForTimeout(60);
      }
      if (resumeTest && turn === 1) {
        await page.reload(); await tap(page, 'resume', { timeout: 25000, wait: 300 }); await tid(page, 'unpause').waitFor(); await settle(page);
        if (await tid(page, 'word').count()) throw new Error('carte visible à la reprise');
        await s('pause'); await tap(page, 'unpause'); await tid(page, 'word').waitFor();
      }
      for (let k = 0; k < 60 && !(await tid(page, 'gain').count()); k++) { await page.clock.fastForward(1000); await page.waitForTimeout(12); if (k === 21) await s('fin-temps', 60); }
      await tid(page, 'gain').waitFor(); await page.waitForTimeout(250); await s('bilan', 400);
      const read = async () => Number(await tid(page, 'gain').first().innerText());
      if ((await read()) !== good) throw new Error(`gain ${await read()} au lieu de ${good}`);
      if (turn === 1) for (const want of [good - 1, good]) { await page.clock.fastForward(300); await tap(page, 'card'); await page.waitForTimeout(80); if ((await read()) !== want) throw new Error('correction sans effet'); }
      total[team] += good; left -= good; await tap(page, 'next');
    }
  };
  const all = total.map((_, i) => i);
  for (let n = 0; n < 3; n++) {
    // Égalité voulue : 10 et 10 cartes à chaque acte.
    await act(n, cards, all, tie ? () => 10 : undefined);
    if (n < 2) { await tid(page, 'next-act').waitFor(); await s('entracte', 500); await tap(page, 'next-act'); }
  }
  await tid(page, 'winner').waitFor(); await s('fin', 700);
  if (tie) {
    if (!(await has(page, 'extra'))) throw new Error('égalité sans rappel');
    turn = 0; await tap(page, 'extra'); await act(3, 9, all, (t, left) => (left > 4 ? 5 : left)); await tid(page, 'winner').waitFor(); await s('rappel', 700);
  }
  const best = Math.max(...total);
  if ((await has(page, 'extra')) !== total.filter((x) => x === best).length > 1) throw new Error(`rappel incohérent : ${total}`);
  console.log(`${name} : ${group} joueurs, ${teamCount} équipes, ${deck.size} cartes, ${total.join('-')} → ${(await tid(page, 'winner').first().innerText()).replace(/\n/g, ' ')}`);
  await tap(page, 'replay'); await tid(page, 'raise').waitFor(); await tap(page, 'quit'); await page.waitForTimeout(450); await s('quitter');
  await tap(page, 'quit-yes'); await tid(page, 'open-players').waitFor();
  if (errors.length) throw new Error(`erreurs console : ${JSON.stringify(errors.slice(0, 3))}`);
  await context.close();
}
const only = process.argv[2];
const b = await launch();
const games = [
  { name: 'mi4', group: 4, shots: true, resumeTest: true },
  { name: 'mi9', group: 9, teamCount: 4, pace: 8, width: 360, height: 640, shots: true },
  { name: 'mi7', group: 7, teamCount: 3, pace: 9, cards: 30 },
  { name: 'mix', group: 6, tie: true, shots: true },
];
const results = await Promise.allSettled(games.filter((g) => !only || g.name === only).map((g) => play(b, g)));
await b.close();
results.forEach((r) => r.status === 'rejected' && console.log('ÉCHEC', String(r.reason).slice(0, 700)));
process.exit(results.some((r) => r.status === 'rejected') ? 1 : 0);
