import { has, hold, launch, settle, phone, shot, tap, tid } from './lib.mjs';

/** Joue une partie entière de Faux Frère. `plan` : qui l'on accuse. */
async function play(b, { group, width = 390, height = 844, setup = [], guess = null, accuse = 'imposteur', name, shots = false, resumeTest = false, reduced = false }) {
  const { page, errors } = await phone(b, { group, width, height, reduced, path: '/jeu/imposteur' });
  const s = (n) => (shots ? shot(page, `${name}-${n}`) : undefined);
  await tap(page, 'play', { timeout: 45000, wait: 400 });
  await tap(page, 'start', { wait: 900 });
  await tid(page, 'hold-secret').waitFor();
  const secrets = [];
  for (let i = 0; i < group; i++) {
    await settle(page);
    if (i === 0) await s('distribution');
    if (await tid(page, 'secret').count()) throw new Error('secret visible sans appui');
    const text = await hold(page, 550, 'hold-secret', async () => {
      if (i === 0) await s('secret');
      return tid(page, 'secret').first().innerText();
    });
    if (await tid(page, 'secret').count()) throw new Error('secret encore visible après relâchement');
    secrets.push(text);
    if (resumeTest && i === 1) {
      await page.reload();
      await tap(page, 'resume', { timeout: 30000, wait: 500 });
      await page.waitForTimeout(1000);
      if (await tid(page, 'secret').count()) throw new Error('secret visible à la reprise');
      await hold(page, 400);
    }
    await tap(page, 'next');
  }
  const names = ['Alice', 'Bruno', 'Chloé', 'David', 'Emma', 'Farid', 'Gaëlle', 'Hugo', 'Inès', 'Jules', 'Karim', 'Léa'];
  const guilty = names[secrets.findIndex((t) => /IMPOSTEUR/.test(t))];
  const word = secrets.find((t) => !/IMPOSTEUR/.test(t));
  if (!guilty || new Set(secrets).size !== 2) throw new Error(`distribution incohérente : ${secrets}`);
  for (let round = 0; round < 8; round++) {
    await page.waitForTimeout(1000);
    if (round === 0) await s('indices');
    while (await has(page, 'clue-next')) await tap(page, 'clue-next');
    await tid(page, 'to-vote').waitFor();
    await settle(page);
    if (round === 0) await s('debat');
    await tap(page, 'to-vote');
    await page.waitForTimeout(1000);
    let voted = 0;
    while (await has(page, 'ready')) {
      if (voted === 0 && round === 0) await s('vote-passe');
      await tap(page, 'ready');
      await page.waitForTimeout(200);
      const wanted = accuse === 'imposteur' ? guilty : names.find((n) => n !== guilty);
      const target = (await tid(page, `vote-${wanted}`).count()) ? wanted : null;
      if (target) { await tap(page, `vote-${target}`); if (voted === 0 && round === 0) { await page.waitForTimeout(300); await s('vote'); } await tap(page, 'vote-ok'); }
      else await tap(page, 'vote-blank');
      voted++;
      await settle(page);
    }
    await page.waitForTimeout(900);
    if (round === 0) await s('depouillement');
    await tap(page, 'continue');
    await page.waitForTimeout(2700);
    if (await has(page, 'identity')) { if (round === 0) await s('identite'); await tap(page, 'continue'); await page.waitForTimeout(1000); }
    if (await has(page, 'guess')) {
      await tid(page, 'guess').first().fill(guess === 'juste' ? word : 'zzz');
      await s('devine');
      await tap(page, 'guess-ok'); await page.waitForTimeout(1300); await s('reponse');
      await tap(page, 'continue'); await page.waitForTimeout(1500);
    }
    if (await has(page, 'winner')) break;
  }
  const winner = await tid(page, 'winner').first().innerText();
  await s('fin');
  await tap(page, 'replay');
  await page.waitForTimeout(1200);
  if (!(await tid(page, 'hold-secret').count())) throw new Error('rejouer ne relance pas');
  await tap(page, 'quit'); await page.waitForTimeout(400); await s('quitter');
  await tap(page, 'quit-yes'); await page.waitForTimeout(900);
  if (!(await tid(page, 'open-players').count())) throw new Error('retour au hub raté');
  console.log(`${name} : ${group} joueurs → ${winner.replace(/\n/g, ' ')}${errors.length ? ' ERREURS ' + JSON.stringify(errors.slice(0, 3)) : ''}`);
  await page.context().close();
}
const b = await launch();
const results = await Promise.allSettled([
  play(b, { name: 'imp5', group: 5, shots: true, guess: 'faux', resumeTest: true }),
  play(b, { name: 'imp4', group: 4, guess: 'juste' }),
  play(b, { name: 'imp12', group: 12, width: 360, height: 640, reduced: true, shots: true, guess: 'faux' }),
  play(b, { name: 'imp3', group: 3, reduced: true, accuse: 'innocent' }),
]);
await b.close();
results.forEach((r) => r.status === 'rejected' && console.log('ÉCHEC', String(r.reason).slice(0, 600)));
process.exit(results.some((r) => r.status === 'rejected') ? 1 : 0);
