import { has, hold, launch, phone, settle, shot, tap, tid } from './lib.mjs';
const NAMES = ['Alice', 'Bruno', 'Chloé', 'David', 'Emma', 'Farid', 'Gaëlle', 'Hugo', 'Inès', 'Jules', 'Karim', 'Léa'];

/** Le robot joue des missions : `target` choisit qui sort (« intrus » ou « agents »). */
async function play(b, { name, group, target, missions = 1, guess = false, secret = true, width = 390, height = 844, shots = false, resumeTest = false }) {
  const setup = JSON.stringify({ options: { taupes: group > 6 ? 2 : 1, blanc: true, debateSeconds: 120, voteMode: secret ? 'secret' : 'leve' }, excluded: [] });
  const { page, errors, context } = await phone(b, { group, width, height, path: '/jeu/undercover', clock: true, storage: { 'gather/setup/undercover': setup } });
  const once = new Set();
  const s = async (n, ms = 250) => { if (shots && !once.has(n)) { once.add(n); await settle(page); await page.waitForTimeout(ms); await shot(page, `${name}-${n}`); } };
  await tid(page, 'play').waitFor({ timeout: 25000 }); await page.waitForTimeout(900); await s('titre');
  await tap(page, 'rules'); await page.waitForTimeout(500); await s('regles'); await tap(page, 'rules-close'); await page.waitForTimeout(300);
  await tap(page, 'play'); await tid(page, 'start').waitFor(); await s('reglages');
  await tap(page, 'start', { wait: 300 });
  for (let m = 1; m <= missions; m++) {
    await tid(page, 'hold-secret').waitFor(); await s('distribution');
    const words = [];
    for (let i = 0; i < group; i++) {
      if (await has(page, 'secret')) throw new Error('mot visible sans appui');
      words.push(await hold(page, 450, 'hold-secret', async () => { const t = await tid(page, 'secret').first().innerText(); await s(/Page blanche/i.test(t) ? 'blanc' : 'mot', 0); return t.split('\n').pop(); }));
      if (await tid(page, 'secret').count()) throw new Error('mot visible après relâchement');
      if (resumeTest && i === 1 && m === 1) {
        await page.reload(); await tap(page, 'resume', { timeout: 30000, wait: 300 }); await tid(page, 'hold-secret').waitFor();
        if (await has(page, 'secret')) throw new Error('mot visible à la reprise');
        await hold(page, 400);
      }
      await tap(page, 'next');
    }
    const count = {}; words.forEach((w) => { count[w] = (count[w] ?? 0) + 1; });
    const common = Object.keys(count).sort((x, y) => count[y] - count[x])[0];
    const isAgent = (n) => words[NAMES.indexOf(n)] === common;
    const out = new Set();
    for (let guard = 0; guard < 300; guard++) {
      await settle(page);
      if (await has(page, 'mission-winner')) break;
      if (await has(page, 'clue-next')) { await s('indices', 900); await tap(page, 'clue-next'); }
      else if (await has(page, 'to-vote')) { await s('debat'); await tap(page, 'to-vote'); }
      else if ((await has(page, 'ready')) || (await has(page, 'vote-ok'))) {
        if (await has(page, 'ready')) { await s('vote-passe'); await tap(page, 'ready'); await page.waitForTimeout(60); }
        const options = await page.locator('[data-testid^="vote-"]').evaluateAll((l) => l.map((e) => e.dataset.testid.slice(5)).filter((x) => !['ok', 'blank'].includes(x)));
        const want = options.find((n) => (target === 'intrus' ? !isAgent(n) : isAgent(n))) ?? options[0];
        await tap(page, `vote-${want}`); await page.waitForTimeout(60); await s('vote'); await tap(page, 'vote-ok');
      } else if (await has(page, 'guess')) {
        await tid(page, 'guess').first().fill(guess ? common : 'rien'); await s('devine'); await tap(page, 'guess-ok');
        await tid(page, 'continue').waitFor(); await s('reponse', 500); await tap(page, 'continue');
      } else if (await has(page, 'identity')) { await page.clock.fastForward(1600); await tid(page, 'continue').waitFor(); await s('verdict', 600); out.add(1); await tap(page, 'continue'); }
      else if (await has(page, 'continue')) { await s('depouillement', 400); await tap(page, 'continue'); }
      else await page.waitForTimeout(60);
    }
    const w = await tid(page, 'mission-winner').first().innerText(); await s('rapport', 900);
    console.log(`${name} : ${group} joueurs, mission ${m} → ${w}`);
    if (m < missions) await tap(page, 'next-mission');
  }
  await tap(page, 'close-case'); await tid(page, 'winner').waitFor(); await s('fin', 800);
  await tap(page, 'replay'); await tid(page, 'hold-secret').waitFor(); await tap(page, 'quit'); await page.waitForTimeout(350); await s('quitter');
  await tap(page, 'quit-yes'); await tid(page, 'open-players').waitFor();
  if (errors.length) throw new Error(`erreurs console : ${JSON.stringify(errors.slice(0, 3))}`);
  await context.close();
}
const b = await launch();
const results = await Promise.allSettled([
  play(b, { name: 'df6', group: 6, target: 'intrus', guess: true, shots: true, resumeTest: true, missions: 2 }),
  play(b, { name: 'df4', group: 4, target: 'agents', missions: 2 }),
  play(b, { name: 'df12', group: 12, target: 'intrus', secret: false, width: 360, height: 640, shots: true }),
]);
await b.close();
results.forEach((r) => r.status === 'rejected' && console.log('ÉCHEC', String(r.reason).slice(0, 700)));
process.exit(results.some((r) => r.status === 'rejected') ? 1 : 0);
