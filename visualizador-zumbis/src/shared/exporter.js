// =====================================================================
// exporter.js — gera spritesheets (PNG com transparência) + metadados (JSON).
// Funciona no navegador e no Node: recebe uma fábrica `createCanvas(w,h)`.
// Convenções: linhas = animações (na ordem do JSON), colunas = quadros.
// Os corpos são exportados SEM efeitos/props: efeitos, projéteis e criaturas
// têm spritesheets próprios em assets/<tipo>/.
// =====================================================================
import { makePose, STD_ANIMS } from './zombieBase.js';

export function animationOrder(ch) {
  const std = STD_ANIMS.filter((k) => ch.animations[k]);
  return [...std, ...Object.keys(ch.animations).filter((k) => !STD_ANIMS.includes(k))];
}
export const frameT = (anim, i) => (anim.loop ? i / anim.frames : anim.frames > 1 ? i / (anim.frames - 1) : 0);

export function renderCharacterSheet(createCanvas, ch) {
  const px = Math.round(ch.frame.cell * ch.frame.ppu), ppu = ch.frame.ppu;
  const names = animationOrder(ch);
  const maxF = Math.max(...names.map((n) => ch.animations[n].frames));
  const canvas = createCanvas(px * maxF, px * names.length), ctx = canvas.getContext('2d');
  const animations = {};
  names.forEach((name, row) => {
    const a = ch.animations[name];
    for (let i = 0; i < a.frames; i++) {
      ctx.save();
      ctx.translate(i * px + px / 2, row * px + px / 2);
      ctx.scale(ppu, ppu);
      const p = makePose({ ...a.pose(frameT(a, i)), x: 0, y: 0 });
      ch.draw(ctx, p, ch.palette);
      ctx.restore();
    }
    animations[name] = {
      label: a.label, row, frames: a.frames,
      frameOrder: Array.from({ length: a.frames }, (_, i) => i),
      frameRects: Array.from({ length: a.frames }, (_, i) => ({ x: i * px, y: row * px, w: px, h: px })),
      duration: a.duration, frameDuration: +(a.duration / a.frames).toFixed(4), loop: a.loop,
      description: a.description,
    };
  });
  return { canvas, meta: { width: px * maxF, height: px * names.length, frameWidth: px, frameHeight: px, animations } };
}

export function assetPixelSize(asset) {
  const ppu = Math.min(4, 480 / Math.max(asset.cell[0], asset.cell[1]));
  return { ppu, w: Math.round(asset.cell[0] * ppu), h: Math.round(asset.cell[1] * ppu) };
}

export function renderAssetSheet(createCanvas, asset) {
  const { ppu, w, h } = assetPixelSize(asset);
  const names = Object.keys(asset.animations);
  const maxF = Math.max(...names.map((n) => asset.animations[n].frames));
  const canvas = createCanvas(w * maxF, h * names.length), ctx = canvas.getContext('2d');
  const animations = {};
  names.forEach((name, row) => {
    const a = asset.animations[name];
    for (let i = 0; i < a.frames; i++) {
      ctx.save();
      ctx.translate(i * w + asset.origin[0] * ppu, row * h + asset.origin[1] * ppu);
      ctx.scale(ppu, ppu);
      a.draw(ctx, frameT(a, i), {});
      ctx.restore();
    }
    animations[name] = {
      label: a.label, row, frames: a.frames, frameOrder: Array.from({ length: a.frames }, (_, i) => i),
      frameRects: Array.from({ length: a.frames }, (_, i) => ({ x: i * w, y: row * h, w, h })),
      duration: a.duration, frameDuration: +(a.duration / a.frames).toFixed(4), loop: a.loop,
    };
  });
  return {
    canvas,
    meta: {
      id: asset.id, kind: asset.kind, label: asset.label, description: asset.description,
      width: w * maxF, height: h * names.length, frameWidth: w, frameHeight: h, pixelsPerUnit: +ppu.toFixed(3),
      originPx: { x: Math.round(asset.origin[0] * ppu), y: Math.round(asset.origin[1] * ppu) },
      cellUnits: { w: asset.cell[0], h: asset.cell[1] }, originUnits: { x: asset.origin[0], y: asset.origin[1] },
      initialDirection: '+X (direita, ângulo 0)', animations,
    },
  };
}
