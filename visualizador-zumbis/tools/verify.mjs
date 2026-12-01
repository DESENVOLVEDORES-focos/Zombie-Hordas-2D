// =====================================================================
// tools/verify.mjs — conferência final automática (node tools/verify.mjs)
//  1. 26 personagens únicos, sem Núcleo / Guardião / Soberano
//  2. estrutura por pasta (draw, animations, palette, manifest.json, assets sem pastas vazias)
//  3. mancha de sangue separada em todos; Kamikaze/Explosivo sem animação `death`
//  4. todas as animações e assets executam sem erro (vários instantes)
//  5. silhuetas comparadas par a par (detecta "cópias recoloridas")
//  6. exports/ contém spritesheet + JSON de cada personagem e asset
// =====================================================================
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createCanvas } from '@napi-rs/canvas';
import { categories } from '../src/zombies/categories.js';
import { composeFrame, drawComposed } from '../src/shared/compose.js';
import { makePose } from '../src/shared/zombieBase.js';
import { allAssets } from '../src/shared/defineCharacter.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let errors = 0;
const bad = (m) => { errors++; console.log('  ✗', m); };
const ok = (m) => console.log('  ✓', m);

const EXPECTED = ['comum', 'corredor', 'rastejante', 'saltador', 'incendiario', 'kamikaze', 'cuspidor', 'puxador', 'fungico', 'parasita', 'incubador', 'transportador', 'curandeiro', 'inspirador', 'gritador', 'explosivo', 'cegante', 'eletrico', 'punho-de-pedra', 'tanque', 'escudo', 'demolidor', 'blindado', 'carregador', 'carapaca', 'devorador'];
const chars = [];
for (const c of categories) for (const id of c.zombies) chars.push((await import(pathToFileURL(path.join(ROOT, 'src/zombies', c.path, id, 'index.js')).href)).default);

console.log('1) lista de personagens');
const ids = chars.map((c) => c.id);
if (new Set(ids).size === ids.length && ids.length === EXPECTED.length && EXPECTED.every((e) => ids.includes(e))) ok(`${ids.length} personagens, cada um uma única vez`); else bad('lista diferente da esperada');
const forbidden = ['nucleo', 'núcleo', 'guardiao', 'guardião', 'soberano'];
const names = chars.map((c) => (c.id + ' ' + c.name).toLowerCase());
if (names.some((n) => forbidden.some((f) => n.includes(f)))) bad('personagem proibido encontrado'); else ok('Núcleo, Guardião e Soberano não existem');

console.log('2) estrutura de pastas');
const emptyDirs = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (fs.readdirSync(path.join(d, e.name)).length ? emptyDirs(path.join(d, e.name)) : [path.join(d, e.name)]) : []));
for (const ch of chars) {
  const dir = path.join(ROOT, 'src/zombies', ch.folder);
  for (const f of ['draw.js', 'animations.js', 'palette.js', 'manifest.json', 'index.js']) if (!fs.existsSync(path.join(dir, f))) bad(`${ch.id}: falta ${f}`);
  for (const a of allAssets(ch)) if (!fs.existsSync(path.join(dir, 'assets', a.folder, `${a.id}.js`))) bad(`${ch.id}: falta assets/${a.folder}/${a.id}.js`);
  const sub = fs.existsSync(path.join(dir, 'assets')) ? fs.readdirSync(path.join(dir, 'assets')) : [];
  for (const s of sub) if (!ch.assets[s] || !ch.assets[s].length) bad(`${ch.id}: assets/${s} sem uso`);
  const e = emptyDirs(dir); if (e.length) bad(`${ch.id}: pastas vazias ${e}`);
  const ex = path.join(ROOT, 'exports', ch.folder);
  if (!fs.existsSync(path.join(ex, `${ch.id}.png`)) || !fs.existsSync(path.join(ex, `${ch.id}.json`))) bad(`${ch.id}: export ausente`);
  for (const a of allAssets(ch)) if (!fs.existsSync(path.join(ex, 'assets', a.folder, `${a.id}.png`)) || !fs.existsSync(path.join(ex, 'assets', a.folder, `${a.id}.json`))) bad(`${ch.id}: export do asset ${a.id} ausente`);
}
if (!errors) ok('arquivos-fonte, manifest.json, assets e exports presentes; sem pastas vazias');

console.log('3) sangue e mortes');
for (const ch of chars) {
  if (!ch.assets.effects.some((a) => a.id === 'blood-stain')) bad(`${ch.id}: sem blood-stain`);
  const dies = ch.animations.death || (ch.id === 'kamikaze' || ch.id === 'explosivo');
  if (!dies) bad(`${ch.id}: sem morte`);
  if (ch.animations.death) {   // a mancha continua visível quando o corpo já sumiu
    const f = composeFrame(ch, 'death', 1), stain = f.layers.find((l) => l && l.asset && l.asset.id === 'blood-stain');
    if (!stain || stain.alpha <= 0) bad(`${ch.id}: morte sem mancha no último quadro`);
  } else {
    const f = composeFrame(ch, 'special', 1), stain = f.layers.find((l) => l && l.asset && l.asset.id === 'blood-stain');
    if (!stain || stain.alpha <= 0 || !f.pose.hidden) bad(`${ch.id}: explosão sem mancha / corpo ainda visível`);
  }
}
if (chars.find((c) => c.id === 'kamikaze').animations.death || chars.find((c) => c.id === 'explosivo').animations.death) bad('Kamikaze/Explosivo não podem ter death separado'); else ok('todos deixam mancha; Kamikaze/Explosivo terminam na explosão (sem death)');

console.log('4) execução de animações e assets');
const cv = createCanvas(300, 300), ctx = cv.getContext('2d');
let n = 0;
for (const ch of chars) {
  for (const [name, a] of Object.entries(ch.animations)) {
    for (let i = 0; i <= 24; i++) {
      try { ctx.save(); ctx.translate(150, 150); ctx.scale(2, 2); drawComposed(ctx, ch, composeFrame(ch, name, i / 24)); ctx.restore(); n++; } catch (e) { bad(`${ch.id}.${name} t=${i / 24}: ${e.message}`); break; }
    }
    if (!(a.duration > 0) || !(a.frames > 0)) bad(`${ch.id}.${name}: duração/quadros inválidos`);
  }
  for (const as of allAssets(ch)) for (const [name, a] of Object.entries(as.animations)) for (let i = 0; i <= 10; i++) {
    try { ctx.save(); ctx.translate(150, 150); a.draw(ctx, i / 10, {}); ctx.restore(); n++; } catch (e) { bad(`${ch.id}/${as.id}.${name}: ${e.message}`); break; }
  }
}
ok(`${n} quadros desenhados sem exceção`);
const inc = chars.find((c) => c.id === 'incubador'), egg = allAssets(inc).find((a) => a.id === 'egg');
if (egg.animations.hatch.loop === false && egg.animations.hatch.duration >= 2) ok('eclosão do ovo é uma animação completa (não cíclica, 2,2 s)'); else bad('eclosão do ovo suspeita');

console.log('5) silhuetas (cópias recoloridas?)');
const S = 64, sil = chars.map((ch) => {
  const c = createCanvas(S, S), x = c.getContext('2d'); x.translate(S / 2, S / 2); const ppu = (S * 0.8) / (ch.frame.cell * 0.62) * (ch.size === 'boss' ? 0.4 : 1) * 0.5;
  x.scale(ppu * 2, ppu * 2); ch.draw(x, makePose({ ...ch.animations.idle.pose(0.25), x: 0, y: 0 }), ch.palette);
  const d = x.getImageData(0, 0, S, S).data, m = new Uint8Array(S * S); for (let i = 0; i < S * S; i++) m[i] = d[i * 4 + 3] > 120 ? 1 : 0; /* ignora a sombra (alfa ~84) */ return m;
});
let worst = [0, '', ''];
for (let i = 0; i < chars.length; i++) for (let j = i + 1; j < chars.length; j++) {
  let inter = 0, uni = 0; for (let k = 0; k < S * S; k++) { inter += sil[i][k] & sil[j][k]; uni += sil[i][k] | sil[j][k]; }
  const iou = uni ? inter / uni : 0; if (iou > worst[0]) worst = [iou, chars[i].id, chars[j].id];
}
if (worst[0] > 0.9) bad(`silhuetas quase idênticas: ${worst[1]} x ${worst[2]} (IoU ${worst[0].toFixed(2)})`); else ok(`par mais parecido: ${worst[1]} x ${worst[2]} (IoU ${worst[0].toFixed(2)}) — nenhuma cópia`);

console.log(errors ? `\n${errors} problema(s)` : '\nTudo certo ✔');
process.exitCode = errors ? 1 : 0;
