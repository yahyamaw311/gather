import { launch, phone, shot, tap } from './lib.mjs';
const b = await launch();
await Promise.all([[390, 844, 6, 'a'], [360, 640, 14, 'b'], [390, 844, 0, 'c']].map(async ([width, height, group, k]) => {
  const { page, errors } = await phone(b, { width, height, group });
  await page.getByTestId('open-players').waitFor({ timeout: 60000 });
  await page.waitForTimeout(900);
  await shot(page, `hub-${k}`);
  if (k === 'a') {
    await tap(page, 'card-imposteur');
    await page.waitForTimeout(260); await shot(page, 'hub-ouverture');
    await page.waitForTimeout(1500); await shot(page, 'imp-titre');
    await tap(page, 'rules'); await page.waitForTimeout(700); await shot(page, 'imp-regles'); await tap(page, 'rules-close'); await page.waitForTimeout(400);
    await tap(page, 'play'); await page.waitForTimeout(300); await shot(page, 'imp-transition'); await page.waitForTimeout(900); await shot(page, 'imp-reglages');
  } else {
    await tap(page, 'open-players'); await page.waitForTimeout(700); await shot(page, `joueurs-${k}`);
    await tap(page, 'players-done'); await page.waitForTimeout(500);
    await tap(page, 'open-settings'); await page.waitForTimeout(700); await shot(page, `reglages-${k}`);
  }
  if (errors.length) console.log(k, errors.slice(0, 5));
}));
await b.close(); console.log('ok');
