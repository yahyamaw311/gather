// Outils de pilotage : ouvre la version web de Gather dans Edge ou Chrome installé, sans téléchargement.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';

export const URL = process.env.GATHER_URL ?? 'http://localhost:8099';
const CHANNELS = [
  ['msedge', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'],
  ['chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'],
];

export async function launch() {
  const found = CHANNELS.find(([, path]) => existsSync(path));
  return chromium.launch({ channel: found?.[0] ?? 'chrome', headless: true });
}

const AVATARS = ['renard', 'hibou', 'ours', 'chat', 'grenouille', 'panda', 'lapin', 'pieuvre', 'requin', 'toucan', 'herisson', 'robot', 'fantome', 'dino', 'lion', 'extra'];
const COLORS = ['#F2542D', '#F5B82E', '#1E9E6A', '#2D7DD2', '#E84A8A', '#12B5C9', '#8A5A2B', '#7AB51D', '#C62839', '#3D4E8A', '#FF8A3D', '#5D6B73'];
const NAMES = ['Alice', 'Bruno', 'Chloé', 'David', 'Emma', 'Farid', 'Gaëlle', 'Hugo', 'Inès', 'Jules', 'Karim', 'Léa', 'Malik', 'Nora', 'Omar', 'Pia'];

export const players = (n) => Array.from({ length: n }, (_, i) => ({ id: `e${i + 1}`, name: NAMES[i], avatar: AVATARS[i], color: COLORS[i % COLORS.length] }));

/** Nouvelle page de téléphone, avec un groupe déjà enregistré. */
export async function phone(browser, { width = 390, height = 844, group = 6, path = '/', reduced = false, storage = {}, clock = false } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, hasTouch: true, locale: 'fr-CA', reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const seed = { 'gather/players': JSON.stringify({ state: { players: players(group) }, version: 1 }), ...storage };
  // ART=serigraphie : même partie, avec l'autre style d'images.
  if (process.env.ART) { const s = JSON.parse(seed['gather/settings'] ?? '{"state":{},"version":1}'); s.state.artStyle = process.env.ART; seed['gather/settings'] = JSON.stringify(s); }
  await context.addInitScript((data) => {
    if (sessionStorage.getItem('graine')) return;
    sessionStorage.setItem('graine', '1');
    for (const [k, v] of Object.entries(data)) localStorage.setItem(k, v);
  }, seed);
  const page = await context.newPage();
  if (clock) { await page.clock.install(); page.fast = true; }
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/favicon|Failed to load resource|autoplay|NotAllowedError/i.test(m.text())) errors.push(m.text().slice(0, 400));
  });
  await page.goto(URL + path, { waitUntil: 'load', timeout: 45000 });
  return { page, context, errors };
}

const dir = process.env.SHOTS ?? 'e2e/captures';
export async function shot(page, name) {
  mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: `${dir}/${name}.png` });
  if (process.env.AUDIT) writeFileSync(`${dir}/${name}.json`, JSON.stringify(await page.evaluate(inspect)));
}

/** Relevé d'accessibilité de l'écran : cibles tactiles, noms, textes coupés, couleurs. Lu par e2e/audit.py. */
function inspect() {
  const W = innerWidth; const H = innerHeight;
  const seen = (e) => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.right < 0 || r.left > W || r.bottom < 0 || r.top > H) return null; let a = 1; for (let n = e; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); a *= Number(c.opacity); if (c.visibility === 'hidden' || c.display === 'none') return null; } return a < 0.05 ? null : { r, a }; };
  const top = (r, e) => { const x = Math.min(W - 2, Math.max(1, r.left + r.width / 2)); const y = Math.min(H - 2, Math.max(1, r.top + r.height / 2)); const n = document.elementFromPoint(x, y); return n !== null && (n === e || e.contains(n) || (n.contains(e) && n.getBoundingClientRect().height < H * 0.95)); };
  const taps = [...document.querySelectorAll('[role=button],[role=radio],[role=checkbox],[role=switch],[role=link],input,button')].flatMap((e) => { const s = seen(e); return s ? [{ w: e.offsetWidth, h: e.offsetHeight, name: (e.getAttribute('aria-label') || e.innerText || e.getAttribute('placeholder') || '').trim().slice(0, 50) }] : []; });
  const texts = [];
  for (const e of document.querySelectorAll('div[dir],span,h1,h2,input')) {
    const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()); if (!own) continue;
    const s = seen(e); if (!s || !top(s.r, e)) continue;
    const c = getComputedStyle(e);
    const cut = (c.overflowX === 'hidden' && e.scrollWidth > e.clientWidth + 1) || (c.webkitLineClamp !== 'none' && e.scrollHeight > e.clientHeight + 4);
    texts.push({ t: e.innerText.slice(0, 60), x: s.r.left, y: s.r.top, w: s.r.width, h: s.r.height, a: s.a, color: c.color, size: parseFloat(c.fontSize), cut, shadow: c.textShadow !== 'none' });
  }
  return { taps, texts };
}

export const tid = (page, id) => page.getByTestId(id);
/** Attend la fin de la transition d'écran en cours. */
export async function settle(page) {
  await page.waitForTimeout(40);
  // Horloge pilotée : on saute la transition au lieu de l'attendre.
  for (let i = 0; page.fast && i < 40 && (await tid(page, 'transition').count()); i++) { await page.clock.fastForward(250); await page.waitForTimeout(12); }
  await page.waitForFunction(() => !document.querySelector('[data-testid="transition"]'), null, { timeout: 8000, polling: 40 });
}
/** Vrai si l'élément est à l'écran, une fois la transition finie. */
export async function has(page, id) {
  await settle(page);
  return (await tid(page, id).count()) > 0;
}
export async function tap(page, id, opts = {}) {
  await settle(page);
  const el = tid(page, id).first();
  await el.waitFor({ state: 'visible', timeout: opts.timeout ?? 8000 });
  await page.waitForTimeout(opts.wait ?? 60);
  // Clic réel au centre de l'élément : s'il est masqué par une transition, le test échoue comme échouerait un doigt.
  await el.scrollIntoViewIfNeeded({ timeout: 1500 }).catch(() => undefined);
  const box = await el.boundingBox();
  if (!box) throw new Error(`élément sans taille : ${id}`);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}
export async function hold(page, ms = 700, id = 'hold-secret', during) {
  await settle(page);
  const el = tid(page, id).first();
  await el.waitFor({ state: 'visible', timeout: 8000 });
  const box = await el.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(ms);
  const result = during ? await during() : undefined;
  await page.mouse.up();
  await page.waitForTimeout(80);
  return result;
}
