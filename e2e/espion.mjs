import { has, hold, launch, phone, settle, shot, tap, tid } from './lib.mjs';
const NAMES = ['Alice', 'Bruno', 'Chloé', 'David', 'Emma', 'Farid', 'Gaëlle', 'Hugo', 'Inès', 'Jules'];

/** `plan` : suite de fins de voyage à provoquer (accuse, innocent, trouve, rate, temps, fuite). */
async function play(b, { name, group, plan, width = 390, height = 844, shots = false, resumeTest = false, options = {} }) {
  const setup = JSON.stringify({ options: { seconds: 480, board: 20, majority: 'majorite', lastChance: true, ...options }, excluded: [] });
  const { page, errors, context } = await phone(b, { group, width, height, path: '/jeu/espion', clock: true, storage: { 'gather/setup/espion': setup } });
  const once = new Set();
  const s = async (n, ms = 250) => { if (shots && !once.has(n)) { once.add(n); await settle(page); await page.waitForTimeout(ms); await shot(page, `${name}-${n}`); } };
  await tid(page, 'play').waitFor({ timeout: 25000 }); await page.waitForTimeout(900); await s('titre');
  await tap(page, 'rules'); await page.waitForTimeout(500); await s('regles'); await tap(page, 'rules-close'); await page.waitForTimeout(300);
  await tap(page, 'play'); await tid(page, 'start').waitFor(); await s('reglages');
  await tap(page, 'start', { wait: 300 });
  for (let m = 0; m < plan.length; m++) {
    await tid(page, 'hold-secret').waitFor(); await s('passeport');
    let spy = null, place = null;
    const roles = [];
    for (let i = 0; i < group; i++) {
      if (await has(page, 'secret')) throw new Error('secret visible sans appui');
      const text = await hold(page, 420, 'hold-secret', async () => { const t = await tid(page, 'secret').first().innerText(); await s(/inconnue/i.test(t) ? 'espion' : 'lieu', 100); return t; });
      if (/inconnue/i.test(text)) { if (spy) throw new Error('deux espions'); spy = NAMES[i]; } else { const l = text.split('\n').filter(Boolean); if (place && place !== l[0]) throw new Error('lieux différents'); place = l[0]; roles.push(l.at(-1)); }
      if (await tid(page, 'secret').count()) throw new Error('secret visible après relâchement');
      if (resumeTest && i === 1 && m === 0) {
        await page.reload(); await tap(page, 'resume', { timeout: 30000, wait: 300 }); await tid(page, 'hold-secret').waitFor();
        if (await has(page, 'secret')) throw new Error('secret visible à la reprise');
        await hold(page, 400);
      }
      await tap(page, 'next');
    }
    if (!spy || new Set(roles).size !== group - 1) throw new Error('rôles en double ou espion absent');
    const agents = NAMES.slice(0, group).filter((n) => n !== spy);
    await tid(page, 'accuse').waitFor(); await s('vol');
    await tap(page, 'places'); await page.waitForTimeout(400); await s('destinations'); await tap(page, 'places-close'); await page.waitForTimeout(250);
    const end = plan[m];
    const accuse = async (from, to, yes) => {
      await tap(page, 'accuse'); await tid(page, `accuser-${from}`).waitFor(); await s('accuse'); await tap(page, `accuser-${from}`); await page.waitForTimeout(80);
      await tap(page, `suspect-${to}`); await s('suspect'); await tap(page, 'accuse-ok'); await tid(page, 'vote-ok').waitFor(); await settle(page);
      for (const n of yes) if (n !== from && n !== to) await tap(page, `agree-${n}`, { wait: 20 });
      await s('vote'); await tap(page, 'vote-ok'); await tid(page, 'continue').waitFor(); await s('resultat'); await tap(page, 'continue');
    };
    const verdict = async () => { await tid(page, 'continue').waitFor({ state: 'detached' }).catch(() => undefined); await settle(page); await page.clock.fastForward(1600); await tid(page, 'continue').waitFor(); await s(`verdict-${end}`, 600); await tap(page, 'continue'); };
    const guess = async (right) => {
      await tid(page, 'guess-ok').waitFor(); await settle(page);
      const all = await page.locator('[data-testid^="lieu-"]').evaluateAll((l) => l.map((e) => e.dataset.testid.slice(5)));
      await tap(page, `lieu-${right ? place : all.find((x) => x !== place)}`); await s('devine'); await tap(page, 'guess-ok');
    };
    if (end === 'accuse' || end === 'rattrape') { await accuse(agents[0], agents[1], []); await tid(page, 'accuse').waitFor(); await accuse(agents[1], spy, agents); await verdict(); await guess(end === 'rattrape'); }
    if (end === 'innocent') { await accuse(spy, agents[0], agents); await verdict(); }
    if (end === 'trouve' || end === 'rate') { await tap(page, 'claim'); await tid(page, `claim-${spy}`).waitFor(); await s('devoile'); await tap(page, `claim-${spy}`); await tap(page, 'claim-ok'); await guess(end === 'trouve'); }
    if (end === 'temps' || end === 'fuite') {
      for (let k = 0; k < 400 && !(await tid(page, 'final-ok').count()); k++) { await page.clock.fastForward(4000); await page.waitForTimeout(15); if (k === 30) await s('vol2', 50); }
      await tid(page, 'final-ok').waitFor(); await settle(page); await s('final');
      if (end === 'fuite') { await tap(page, `final-${agents[0]}`); await tap(page, `final-${spy}`); await tap(page, 'final-ok'); await page.waitForTimeout(100); await settle(page); await tap(page, 'final-ok'); } else { await tap(page, `final-${spy}`); await tap(page, 'final-ok'); await verdict(); await guess(false); }
    }
    await tid(page, 'trip-winner').waitFor(); const w = await tid(page, 'trip-winner').first().innerText(); await s('arrivee', 700);
    const expected = ['accuse', 'rate', 'temps'].includes(end) ? /voyageurs/i : /espion/i;
    if (!expected.test(w)) throw new Error(`${end} : gagnant inattendu ${w}`);
    console.log(`${name} : ${group} joueurs, ${end} → ${w}`);
    if (m < plan.length - 1) await tap(page, 'next-trip');
  }
  await tap(page, 'stop'); await tid(page, 'winner').waitFor(); await s('fin', 800);
  await tap(page, 'replay'); await tid(page, 'hold-secret').waitFor(); await tap(page, 'quit'); await page.waitForTimeout(350); await s('quitter');
  await tap(page, 'quit-yes'); await tid(page, 'open-players').waitFor();
  if (errors.length) throw new Error(`erreurs console : ${JSON.stringify(errors.slice(0, 3))}`);
  await context.close();
}
const b = await launch();
const results = await Promise.allSettled([
  play(b, { name: 'ti6', group: 6, plan: ['accuse', 'trouve'], shots: true, resumeTest: true }),
  play(b, { name: 'ti4', group: 4, plan: ['innocent', 'rate', 'rattrape'], options: { majority: 'unanime' } }),
  play(b, { name: 'ti10', group: 10, plan: ['temps', 'fuite'], width: 360, height: 640, shots: true, options: { seconds: 300, board: 30 } }),
]);
await b.close();
results.forEach((r) => r.status === 'rejected' && console.log('ÉCHEC', String(r.reason).slice(0, 700)));
process.exit(results.some((r) => r.status === 'rejected') ? 1 : 0);
