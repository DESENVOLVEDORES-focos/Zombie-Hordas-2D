// =====================================================================
// tools/export.mjs — gera exports/ (spritesheets PNG + JSON) e os manifest.json
// de cada personagem, usando os MESMOS módulos de desenho do visualizador.
//   node tools/export.mjs            -> todos os personagens
//   node tools/export.mjs tanque     -> apenas um personagem (id)
// =====================================================================
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createCanvas } from '@napi-rs/canvas';
import { categories } from '../src/zombies/categories.js';
import { renderCharacterSheet, renderAssetSheet, animationOrder } from '../src/shared/exporter.js';
import { allAssets } from '../src/shared/defineCharacter.js';
import { makePose, STD_ANIMS } from '../src/shared/zombieBase.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const only = process.argv[2];
const write = (f, data) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); };
const json = (f, o) => write(f, JSON.stringify(o, null, 2) + '\n');
const png = (f, canvas) => write(f, canvas.toBuffer('image/png'));
const rel = (f) => path.relative(ROOT, f).split(path.sep).join('/');

const loaded = [];
for (const cat of categories) {
  for (const id of cat.zombies) {
    const file = path.join(ROOT, 'src/zombies', cat.path, id, 'index.js');
    if (!fs.existsSync(file)) { console.warn('! faltando', rel(file)); continue; }
    loaded.push({ cat, ch: (await import(pathToFileURL(file).href)).default });
  }
}

for (const { cat, ch } of loaded) {
  if (only && only !== ch.id) continue;
  const srcDir = path.join(ROOT, 'src/zombies', ch.folder);
  const outDir = path.join(ROOT, 'exports', ch.folder);
  const { canvas, meta } = renderCharacterSheet(createCanvas, ch);
  png(path.join(outDir, `${ch.id}.png`), canvas);
  const px = meta.frameWidth;
  const common = {
    id: ch.id, name: ch.name, gameId: ch.gameId ?? null, category: cat.id, categoryLabel: cat.label, folder: ch.folder,
    description: ch.description, clothing: ch.clothing,
    initialDirection: '+X (direita, ângulo 0): o personagem nasce virado para a direita; gire o sprite para mudar a direção.',
    frameClass: ch.size,
    frameWorldUnits: ch.frame.cell, pixelsPerUnit: ch.frame.ppu,
    origin: { x: px / 2, y: px / 2, normalized: [0.5, 0.5], note: 'Centro do quadro = centro do tronco (0,0 do mundo). A sombra faz parte do quadro.' },
  };
  json(path.join(outDir, `${ch.id}.json`), {
    ...common, spritesheet: `${ch.id}.png`,
    sheet: { width: meta.width, height: meta.height, frameWidth: px, frameHeight: px, layout: 'linhas = animações (na ordem de animationOrder); colunas = quadros' },
    animationOrder: animationOrder(ch), animations: meta.animations, unavailable: ch.unavailable,
    notes: 'Spritesheet contém somente o corpo. Efeitos, projéteis e criaturas estão em assets/.',
  });

  const assetEntries = [];
  for (const a of allAssets(ch)) {
    const r = renderAssetSheet(createCanvas, a);
    const base = path.join(outDir, 'assets', a.folder, a.id);
    png(`${base}.png`, r.canvas);
    json(`${base}.json`, { ...r.meta, spritesheet: `${a.id}.png`, owner: ch.id });
    assetEntries.push({
      id: a.id, kind: a.kind, label: a.label, source: rel(path.join(srcDir, 'assets', a.folder, `${a.id}.js`)),
      spritesheet: rel(`${base}.png`), metadata: rel(`${base}.json`), animations: Object.keys(a.animations),
    });
  }

  json(path.join(srcDir, 'manifest.json'), {
    ...common,
    sourceFiles: { index: 'index.js', draw: 'draw.js', animations: 'animations.js', palette: 'palette.js' },
    palette: ch.palette,
    exports: { spritesheet: rel(path.join(outDir, `${ch.id}.png`)), metadata: rel(path.join(outDir, `${ch.id}.json`)) },
    animations: [
      ...STD_ANIMS.map((k) => ch.animations[k]
        ? { id: k, available: true, label: ch.animations[k].label, frames: ch.animations[k].frames, duration: ch.animations[k].duration, loop: ch.animations[k].loop }
        : { id: k, available: false, reason: ch.unavailable[k] ?? 'Não se aplica a este personagem.' }),
      ...Object.keys(ch.animations).filter((k) => !STD_ANIMS.includes(k)).map((k) => ({
        id: k, available: true, extra: true, label: ch.animations[k].label, frames: ch.animations[k].frames, duration: ch.animations[k].duration, loop: ch.animations[k].loop,
      })),
    ],
    assets: assetEntries,
  });
  console.log('ok', ch.id.padEnd(16), `${meta.width}x${meta.height}`, `assets: ${assetEntries.length}`);
}

// ---------- comparativo lado a lado (conferência de identidade visual) ----------
if (!only && loaded.length) {
  const COLS = 7, S = 200, rows = Math.ceil(loaded.length / COLS);
  const cv = createCanvas(COLS * S, rows * S), ctx = cv.getContext('2d');
  ctx.fillStyle = '#2b3a2f'; ctx.fillRect(0, 0, cv.width, cv.height);
  loaded.forEach(({ ch }, i) => {
    const cx = (i % COLS) * S + S / 2, cy = Math.floor(i / COLS) * S + S / 2 - 8;
    const ppu = ch.size === 'boss' ? 1.35 : ch.size === 'large' ? 3.4 : 4.6;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(ppu, ppu);
    ch.draw(ctx, makePose({ ...ch.animations.idle.pose(0.25), x: 0, y: 0 }), ch.palette);
    ctx.restore();
    ctx.fillStyle = '#e8f0e8'; ctx.font = '14px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(ch.name, cx, Math.floor(i / COLS) * S + S - 8);
  });
  png(path.join(ROOT, 'exports/_comparativo/lado-a-lado.png'), cv);
  console.log('comparativo gerado');
}
