// Dessine l'icône, l'écran de lancement et le favicon à partir d'un seul SVG. Usage : node scripts/make-icons.mjs
import { writeFileSync } from 'node:fs';
import { launch } from '../e2e/lib.mjs';

const C = { green: '#0E4B43', deep: '#08332E', cream: '#FFFAEF', tomato: '#F2542D', mustard: '#F5B82E', sky: '#8CC7D6' };
const checks = (() => {
  let out = '';
  for (let i = 0; i < 12; i += 2) out += `<rect x="${i * 60 - 330}" y="-400" width="60" height="800" fill="${C.tomato}" opacity=".5"/><rect x="-400" y="${i * 60 - 330}" width="800" height="60" fill="${C.tomato}" opacity=".5"/>`;
  return out;
})();
const dots = (r, size) => [[-90, C.tomato], [-150, C.mustard], [150, C.sky], [100, C.tomato], [50, C.mustard]]
  .map(([a, c]) => `<circle cx="${Math.cos((a * Math.PI) / 180) * r}" cy="${Math.sin((a * Math.PI) / 180) * r}" r="${size}" fill="${c}" stroke="${C.cream}" stroke-width="14"/>`).join('');
const mark = (mono) => `<circle r="132" fill="none" stroke="${mono ?? C.cream}" stroke-width="74" stroke-dasharray="640 190" transform="rotate(8)"/><path d="M0 0H132" stroke="${mono ?? C.cream}" stroke-width="74" stroke-linecap="round"/>`;
const table = `<defs><clipPath id="t"><circle r="300"/></clipPath></defs><circle cx="10" cy="22" r="306" fill="#041F1C" opacity=".4"/><g clip-path="url(#t)"><circle r="300" fill="${C.cream}"/>${checks}</g><circle r="292" fill="none" stroke="${C.cream}" stroke-width="16"/><circle r="214" fill="${C.green}"/>`;
const scene = `${table}${mark()}${dots(356, 62)}`;
const svg = (size, body, bg, scale = 1) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-512 -512 1024 1024">${bg ? `<rect x="-512" y="-512" width="1024" height="1024" fill="${bg}"/>` : ''}<g transform="scale(${scale})">${body}</g></svg>`;

const jobs = [
  ['icon', 1024, svg(1024, scene, C.green, 1.08)],
  ['android-icon-foreground', 1024, svg(1024, scene, null, 0.72)],
  ['android-icon-background', 1024, svg(1024, '', C.green)],
  ['android-icon-monochrome', 1024, svg(1024, `${mono()}`, null, 0.95)],
  ['splash-icon', 1024, svg(1024, scene, null, 1.05)],
  ['favicon', 64, svg(64, scene, null, 1.15)],
];
function mono() {
  return `${mark('#fff')}${[-90, -150, 150, 100, 50].map((a) => `<circle cx="${Math.cos((a * Math.PI) / 180) * 262}" cy="${Math.sin((a * Math.PI) / 180) * 262}" r="46" fill="#fff"/>`).join('')}`;
}
const browser = await launch();
await Promise.all(jobs.map(async ([name, size, body]) => {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<style>*{margin:0;background:transparent}</style>${body}`);
  writeFileSync(`assets/${name}.png`, await page.screenshot({ omitBackground: true }));
}));
await browser.close();
