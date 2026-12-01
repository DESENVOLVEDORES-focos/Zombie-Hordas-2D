// =====================================================================
// tools/preview.mjs — renderiza quadros do palco do visualizador (mesmo motor) em PNG
// para conferência rápida, sem navegador.
//   node tools/preview.mjs incubador:special cegante:special --cols=5 --out=.preview/a.png
// Cada linha = uma animação (personagem:animação); colunas = instantes da animação.
// =====================================================================
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createCanvas } from '@napi-rs/canvas';
import { categories } from '../src/zombies/categories.js';
import { StagePlayer } from '../src/viewer/main.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const a = args.find((x) => x.startsWith(`--${k}=`)); return a ? a.split('=')[1] : d; };
const specs = args.filter((a) => !a.startsWith('--'));
const COLS = +opt('cols', 5), W = +opt('w', 400), H = +opt('h', 250), out = opt('out', '.preview/preview.png');

const find = async (id) => {
  for (const c of categories) if (c.zombies.includes(id)) return (await import(pathToFileURL(path.join(ROOT, 'src/zombies', c.path, id, 'index.js')).href)).default;
  throw new Error('personagem não encontrado: ' + id);
};

const sheet = createCanvas(COLS * W, specs.length * H), sc = sheet.getContext('2d');
sc.fillStyle = '#111'; sc.fillRect(0, 0, sheet.width, sheet.height);
for (let r = 0; r < specs.length; r++) {
  const [id, anim, ang] = specs[r].split(':');
  const ch = await find(id), cv = createCanvas(W, H), p = new StagePlayer(cv);
  p.resize(W, H, 1); p.set({ character: ch, anim, angle: +(ang || 0), showRef: true, showOrigin: true });
  for (let c = 0; c < COLS; c++) {
    const u = COLS > 1 ? c / (COLS - 1) : 0;
    p.seek(Math.min(0.999, u)); p.render();
    sc.drawImage(cv, c * W, r * H);
    sc.fillStyle = '#fff'; sc.font = '12px sans-serif'; sc.fillText(`${id}:${anim}  t=${u.toFixed(2)}`, c * W + 6, r * H + 14);
  }
}
fs.mkdirSync(path.dirname(path.join(ROOT, out)), { recursive: true });
fs.writeFileSync(path.join(ROOT, out), sheet.toBuffer('image/png'));
console.log('ok ->', out);
