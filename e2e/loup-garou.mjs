import { has, hold, launch, phone, settle, shot, tap, tid } from './lib.mjs';

const POWERS = [['Chaque nuit, choisis une proie', 'loup'], ['Aucun pouvoir', 'villageois'], ['Chaque nuit, découvre', 'voyante'], ['Deux potions', 'sorciere'], ['Si on t’élimine', 'chasseur'], ['Au début, lie', 'cupidon'], ['Quand les loups', 'petite-fille'], ['Chaque nuit, protège', 'garde']];
const NAMES = ['Alice', 'Bruno', 'Chloé', 'David', 'Emma', 'Farid', 'Gaëlle', 'Hugo', 'Inès', 'Jules', 'Karim', 'Léa', 'Malik', 'Nora', 'Omar', 'Pia'];

/** Voix coupée et horloge accélérée : la nuit garde ses délais, mais le robot ne les attend pas. */
async function play(b, { name, group, side, width = 390, height = 844, secret = false, shots = false, resumeTest = false, cupid = 'même' }) {
  const setup = JSON.stringify({ options: { composition: null, debateSeconds: 180, voteMode: secret ? 'secret' : 'leve', showRoles: true }, excluded: [] });
  const { page, errors, context } = await phone(b, {
    group, width, height, path: '/jeu/loup-garou', clock: true,
    storage: { 'gather/setup/loup-garou': setup, 'gather/settings': JSON.stringify({ state: { narrator: false }, version: 1 }) },
  });
  const s = (n) => (shots ? shot(page, `${name}-${n}`) : undefined);
  const skip = async (ms) => { await page.clock.fastForward(ms); await page.waitForTimeout(25); };
  const pick = (who) => tap(page, `pick-${who}`);
  await tap(page, 'play', { timeout: 45000, wait: 400 });
  await tid(page, 'start').waitFor();
  await settle(page); await page.waitForTimeout(300); await s('reglages');
  await tap(page, 'start', { wait: 500 });
  await tid(page, 'hold-secret').waitFor();
  const roles = {};
  for (let i = 0; i < group; i++) {
    if (i === 0) { await settle(page); await s('distribution'); }
    if (await tid(page, 'secret').count()) throw new Error('carte visible sans appui');
    const text = await hold(page, 480, 'hold-secret', async () => {
      const t = await tid(page, 'secret').first().innerText();
      if (i < 2) await s(`carte${i}`);
      return t;
    });
    if (await tid(page, 'secret').count()) throw new Error('carte encore visible');
    roles[NAMES[i]] = POWERS.find(([p]) => text.includes(p))[1];
    await tap(page, 'next');
  }
  const who = (r) => NAMES.find((n) => roles[n] === r);
  const wolves = NAMES.filter((n) => roles[n] === 'loup');
  const dead = new Set();
  const living = () => NAMES.slice(0, group).filter((n) => !dead.has(n));
  const visible = (id) => tid(page, id).count();
  let nights = 0;
  let resumed = false;
  const seen = new Set();

  for (let guard = 0; guard < 400; guard++) {
    await settle(page);
    if (await visible('winner')) break;
    if (await visible('night-go')) {
      if (!seen.has('porte')) { seen.add('porte'); await page.waitForTimeout(300); await s('porte'); }
      nights += 1;
      await tap(page, 'night-go');
    } else if (await visible('night-wait')) {
      if (!seen.has('attente')) { seen.add('attente'); await page.waitForTimeout(400); await s('attente'); }
      if (resumeTest && !resumed) {
        resumed = true;
        await page.reload();
        await tap(page, 'resume', { timeout: 30000, wait: 300 });
        await settle(page);
        if (!(await visible('night-go'))) throw new Error('la reprise doit passer par l’écran neutre');
        if (await visible('vision')) throw new Error('vision visible à la reprise');
        continue;
      }
      await skip(4000);
    } else if (await visible('vision')) {
      await page.waitForTimeout(500); if (!seen.has('vision')) { seen.add('vision'); await s('vision'); }
      await tap(page, 'night-close');
    } else if (await visible('witch-heal')) {
      await page.waitForTimeout(250); if (!seen.has('sorciere')) { seen.add('sorciere'); await s('sorciere'); }
      if (nights === 1 && !seen.has('soin')) { seen.add('soin'); await tap(page, 'witch-heal'); await page.waitForTimeout(80); }
      await tap(page, 'night-ok');
    } else if (await visible('night-ok')) {
      await page.waitForTimeout(200);
      const title = await page.getByRole('heading').allInnerTexts();
      const ask = title.join(' ');
      const step = /aimera/.test(ask) ? 'cupidon' : /protèges/.test(ask) ? 'garde' : /carte veux-tu/.test(ask) ? 'voyante' : 'loups';
      const options = (await page.locator('[data-testid^="pick-"]').evaluateAll((l) => l.map((e) => e.dataset.testid.slice(5))));
      if (step === 'cupidon') {
        const sane = living().filter((n) => roles[n] !== 'loup' && roles[n] !== 'cupidon');
        await pick(cupid === 'mixte' ? wolves[0] : sane[0]); await pick(sane[1]);
      } else if (step === 'loups') {
        const prey = options.filter((n) => side !== 'chasseur' ? roles[n] !== 'chasseur' : true);
        await pick(side === 'chasseur' && options.includes(who('chasseur')) ? who('chasseur') : prey[nights % prey.length] ?? options[0]);
      } else await pick(options[nights % options.length]);
      if (!seen.has(step)) { seen.add(step); await page.waitForTimeout(150); await s(`nuit-${step}`); }
      await tap(page, 'night-ok');
    } else if (await visible('hold-secret')) {
      for (let i = 0; i < group; i++) {
        await hold(page, 420, 'hold-secret', async () => { await tid(page, 'secret').first().waitFor(); if (i < 1) await s('lettre'); });
        await tap(page, 'next');
      }
    } else if (await visible('dawn')) {
      if (!seen.has('aube')) { seen.add('aube'); await skip(3500); await s('aube'); }
      await skip(3000);
    } else if (await visible('announce')) {
      await skip(1500); await page.waitForTimeout(300);
      if (!seen.has('annonce') || (!seen.has('annonce2') && /vides|vide|parlé/.test(await tid(page, 'announce').innerText()))) { seen.add(seen.has('annonce') ? 'annonce2' : 'annonce'); await page.waitForTimeout(900); await s(`annonce${seen.has('annonce2') ? 2 : 1}`); }
      await tap(page, 'continue');
    } else if (await visible('hunter-ok')) {
      const target = side === 'loups' ? living().find((n) => roles[n] !== 'loup' && roles[n] !== 'chasseur') : wolves.find((n) => !dead.has(n));
      const options = (await page.locator('[data-testid^="pick-"]').evaluateAll((l) => l.map((e) => e.dataset.testid.slice(5))));
      await pick(options.includes(target) ? target : options[0]); await page.waitForTimeout(150); await s('chasseur');
      await tap(page, 'hunter-ok');
    } else if (await visible('to-vote')) {
      if (!seen.has('debat')) { seen.add('debat'); await page.waitForTimeout(400); await s('debat'); }
      await tap(page, 'to-vote');
    } else if ((await visible('ready')) || (await visible('vote-ok'))) {
      if (await visible('ready')) {
        if (!seen.has('pret')) { seen.add('pret'); await s('vote-passe'); }
        await tap(page, 'ready'); await page.waitForTimeout(120);
      }
      const options = (await page.locator('[data-testid^="pick-"]').evaluateAll((l) => l.map((e) => e.dataset.testid.slice(5))));
      const target = options.find((n) => (side === 'loups' ? roles[n] !== 'loup' && roles[n] !== 'chasseur' : roles[n] === 'loup')) ?? options[0];
      await pick(target); await page.waitForTimeout(120);
      if (!seen.has('vote')) { seen.add('vote'); await s('vote'); }
      await tap(page, 'vote-ok');
    } else if (await visible('continue')) {
      if (!seen.has('compte')) { seen.add('compte'); await page.waitForTimeout(500); await s('depouillement'); }
      await tap(page, 'continue');
    } else await page.waitForTimeout(80);
  }
  if (!(await visible('winner'))) { await shot(page, `${name}-bloque`); throw new Error(`${name} : partie bloquée`); }
  const winner = await tid(page, 'winner').first().innerText();
  await skip(1500); await page.waitForTimeout(500); await s('fin');
  await tap(page, 'replay'); await tid(page, 'hold-secret').waitFor();
  await tap(page, 'quit'); await page.waitForTimeout(350); await s('quitter');
  await tap(page, 'quit-yes'); await tid(page, 'open-players').waitFor();
  console.log(`${name} : ${group} joueurs, ${nights} nuits → ${winner}${errors.length ? ' ERREURS ' + JSON.stringify(errors.slice(0, 3)) : ''}`);
  await context.close();
}
const b = await launch();
const only = process.argv[2];
const plans = [
  { name: 'loup9', group: 9, side: 'village', shots: true, resumeTest: true },
  { name: 'loup6', group: 6, side: 'loups', secret: true, width: 360, height: 640, shots: true },
  { name: 'loup11', group: 11, side: 'loups', cupid: 'mixte' },
  { name: 'loup16', group: 16, side: 'chasseur', shots: true },
].filter((p) => !only || p.name === only);
const results = await Promise.allSettled(plans.map((p) => play(b, p)));
await b.close();
results.forEach((r, i) => r.status === 'rejected' && console.log('ÉCHEC', plans[i].name, String(r.reason).slice(0, 600)));
process.exit(results.some((r) => r.status === 'rejected') ? 1 : 0);
