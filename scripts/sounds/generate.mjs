// Génère tous les sons de Gather dans le dossier assets/ de chaque jeu. Un processus léger par jeu : `npm run sounds`.
import { mkdirSync, readdirSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { normalize, writeWav } from './dsp.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, '..', '..', 'src');
const folder = (bank) => (bank === 'hub' ? join(src, 'hub', 'assets') : join(src, 'games', bank, 'assets'));

if (isMainThread) {
  const only = process.argv.slice(2);
  const banks = readdirSync(join(here, 'bank')).map((f) => f.replace('.mjs', '')).filter((b) => !only.length || only.includes(b));
  const queue = [...banks];
  const next = () => {
    const bank = queue.shift();
    if (!bank) return Promise.resolve();
    return new Promise((ok, ko) => {
      const w = new Worker(fileURLToPath(import.meta.url), { workerData: bank });
      w.on('message', (m) => console.log(m));
      w.on('error', ko);
      w.on('exit', ok);
    }).then(next);
  };
  await Promise.all(Array.from({ length: Math.min(banks.length, Math.max(1, availableParallelism() - 2)) }, next));
} else {
  const bank = workerData;
  const mod = await import(pathToFileURL(join(here, 'bank', `${bank}.mjs`)).href);
  const dir = folder(bank);
  mkdirSync(dir, { recursive: true });
  let bytes = 0;
  for (const [name, make] of Object.entries(mod.default)) {
    const r = make();
    const { buf, peak = name.startsWith('ambience') ? -7 : -3 } = r instanceof Float32Array ? { buf: r } : r;
    writeWav(join(dir, `${name}.wav`), normalize(buf, peak));
    bytes += 44 + buf.length * 2;
  }
  parentPort.postMessage(`${bank} : ${Object.keys(mod.default).length} sons, ${(bytes / 1024).toFixed(0)} Ko`);
}
