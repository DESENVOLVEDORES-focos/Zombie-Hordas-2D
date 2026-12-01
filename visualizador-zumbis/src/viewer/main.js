// =====================================================================
// viewer/main.js — motor do visualizador (independente de React).
//  - StagePlayer: palco Canvas 2D que reproduz animações de um zumbi (corpo + efeitos
//    + props) ou pré-visualiza um asset isolado (projétil / criatura / efeito).
//  - Miniaturas e galeria.
//  - Exportação de spritesheet PNG + JSON direto do navegador (mesmo código do Node).
// A interface (App.tsx) apenas controla este motor.
// =====================================================================
import { composeFrame, drawComposed, drawAssetPreview } from '../shared/compose.js';
import { makePose, clamp } from '../shared/zombieBase.js';
import { renderCharacterSheet, renderAssetSheet, animationOrder } from '../shared/exporter.js';
import { allAssets } from '../shared/defineCharacter.js';

const GROUND = '#1d2a22', TILE = '#202f26';

function drawGround(ctx, cx, cy, vw, vh, ox, oy, zoom) {
  const S = 16, x0 = cx - vw / 2 - S, y0 = cy - vh / 2 - S, x1 = cx + vw / 2 + S, y1 = cy + vh / 2 + S;
  ctx.fillStyle = GROUND; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  const mod = (v) => ((v % S) + S) % S;
  const sx = Math.floor((x0 - mod(ox)) / S) * S + mod(ox), sy = Math.floor((y0 - mod(oy)) / S) * S + mod(oy);
  ctx.fillStyle = TILE;
  for (let x = sx, i = Math.round((sx - ox) / S); x < x1; x += S, i++) for (let y = sy, j = Math.round((sy - oy) / S); y < y1; y += S, j++) if ((i + j) & 1) ctx.fillRect(x, y, S, S);
  ctx.strokeStyle = 'rgba(255,255,255,0.045)'; ctx.lineWidth = 1 / zoom; ctx.beginPath();
  for (let x = sx; x < x1; x += S) { ctx.moveTo(x, y0); ctx.lineTo(x, y1); }
  for (let y = sy; y < y1; y += S) { ctx.moveTo(x0, y); ctx.lineTo(x1, y); }
  ctx.stroke();
}

export class StagePlayer {
  constructor(canvas) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d');
    this.o = { character: null, anim: 'idle', asset: null, assetAnim: null, zoom: 1, angle: 0, playing: true, speed: 1, repeat: true, showRef: true, showFrame: false, showOrigin: true };
    this.clock = 0; this.w = 900; this.h = 560; this.dpr = 1; this.onProgress = null; this._raf = 0; this._last = 0; this._emit = 0;
  }
  key() { const o = this.o; return [o.character && o.character.id, o.anim, o.asset && o.asset.id, o.assetAnim].join('|'); }
  set(patch) { const k = this.key(); Object.assign(this.o, patch); if (this.key() !== k) this.clock = 0; }
  resize(w, h, dpr = 1) {
    this.w = w; this.h = h; this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr);
  }
  current() {
    const o = this.o;
    if (o.asset) { const a = o.asset.animations[o.assetAnim || o.asset.defaultAnim]; return { duration: a.duration, loop: a.loop, hold: a.loop ? 0 : 0.9, frames: a.frames, speed: 0 }; }
    const a = o.character.animations[o.anim];
    return { duration: a.duration, loop: a.loop, hold: a.hold ?? 0.7, frames: a.frames, speed: a.speed || 0 };
  }
  progress() {
    const c = this.current(), cycle = c.loop ? c.duration : c.duration + c.hold;
    const tt = c.loop || this.o.repeat ? this.clock % cycle : Math.min(this.clock, cycle - 1e-6);
    return c.loop ? tt / c.duration : Math.min(1, tt / c.duration);
  }
  seek(u) { this.clock = clamp(u) * this.current().duration; }
  start() {
    const loop = (now) => {
      const dt = Math.min(0.1, (now - (this._last || now)) / 1000); this._last = now;
      if (this.o.playing) this.clock += dt * this.o.speed;
      this.render();
      if (this.onProgress && now - this._emit > 70) { this._emit = now; this.onProgress(this.progress()); }
      this._raf = requestAnimationFrame(loop);
    };
    this._raf = requestAnimationFrame(loop);
  }
  stop() { cancelAnimationFrame(this._raf); }

  render() {
    const { ctx, w, h, dpr, o } = this;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = GROUND; ctx.fillRect(0, 0, w, h);
    if (!o.character && !o.asset) return;
    if (o.asset) this.renderAsset(); else this.renderCharacter();
  }

  renderCharacter() {
    const { ctx, w, h, o } = this, ch = o.character, a = ch.animations[o.anim];
    if (!a) return;
    const t = this.progress(), frame = composeFrame(ch, o.anim, t);
    const fit = clamp(Math.min(w / 900, h / 560), 0.4, 1.6);
    const zoom = ch.viewZoom * (a.zoom ?? 1) * o.zoom * fit, [cx, cy] = frame.cam, ang = (o.angle * Math.PI) / 180;
    const sp = a.speed ? a.speed * this.clock : 0;
    ctx.save(); ctx.translate(w / 2, h / 2); ctx.scale(zoom, zoom); ctx.translate(-cx, -cy);
    drawGround(ctx, cx, cy, w / zoom, h / zoom, -Math.cos(ang) * sp, -Math.sin(ang) * sp, zoom);
    ctx.restore();
    ctx.save(); ctx.translate(w / 2, h / 2); ctx.scale(zoom, zoom); ctx.rotate(ang); ctx.translate(-cx, -cy);
    const { x, y } = frame.pose;
    if (o.showFrame) { const c = ch.frame.cell; ctx.strokeStyle = 'rgba(255,200,90,0.5)'; ctx.lineWidth = 1 / zoom; ctx.setLineDash([4 / zoom, 3 / zoom]); ctx.strokeRect(x - c / 2, y - c / 2, c, c); ctx.setLineDash([]); }
    if (o.showRef) { ctx.strokeStyle = 'rgba(120,200,255,0.55)'; ctx.lineWidth = 1 / zoom; ctx.setLineDash([3 / zoom, 3 / zoom]); ctx.strokeRect(x - 16, y - 16, 32, 32); ctx.setLineDash([]); }
    drawComposed(ctx, ch, frame);
    if (o.showOrigin) {
      ctx.strokeStyle = '#ff5a6a'; ctx.fillStyle = '#ff5a6a'; ctx.lineWidth = 1.2 / zoom;
      ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x + 4, y); ctx.moveTo(x, y - 4); ctx.lineTo(x, y + 4); ctx.stroke();
      const L = 22; ctx.beginPath(); ctx.moveTo(x, y + 0.001); ctx.lineTo(x + L, y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + L + 3.4, y); ctx.lineTo(x + L - 1, y - 2.2); ctx.lineTo(x + L - 1, y + 2.2); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  renderAsset() {
    const { ctx, w, h, o } = this, as = o.asset, [cw, chh] = as.cell, [ox, oy] = as.origin;
    const zoom = ((Math.min(w, h) * 0.66) / Math.max(cw, chh)) * o.zoom, t = this.progress();
    ctx.save(); ctx.translate(w / 2, h / 2); ctx.scale(zoom, zoom);
    drawGround(ctx, 0, 0, w / zoom, h / zoom, 0, 0, zoom);
    drawAssetPreview(ctx, as, o.assetAnim || as.defaultAnim, t, {}, o.showFrame || o.showRef);
    if (o.showOrigin) {
      const px = ox - cw / 2, py = oy - chh / 2;
      ctx.strokeStyle = '#ff5a6a'; ctx.lineWidth = 1 / zoom; ctx.beginPath(); ctx.moveTo(px - 3, py); ctx.lineTo(px + 3, py); ctx.moveTo(px, py - 3); ctx.lineTo(px, py + 3); ctx.stroke();
    }
    ctx.restore();
  }
}

// ----------------------------------------------------------- miniaturas
const BODY_PPU = { normal: 1, large: 0.78, boss: 0.36 };
export function drawBody(ctx, ch, animName, t, px, py, scale) {
  const a = ch.animations[animName] || ch.animations.idle;
  ctx.save(); ctx.translate(px, py); ctx.scale(scale * BODY_PPU[ch.size], scale * BODY_PPU[ch.size]);
  ch.draw(ctx, makePose({ ...a.pose(t), x: 0, y: 0 }), ch.palette);
  ctx.restore();
}
export function drawZombieThumb(canvas, ch, size = 56) {
  const dpr = Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
  canvas.width = size * dpr; canvas.height = size * dpr;
  const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, size, size);
  drawBody(ctx, ch, 'idle', 0.25, size / 2, size / 2, size / 34);
}
export function drawAssetThumb(canvas, asset, animName, t, size = 56) {
  const dpr = Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
  if (canvas.width !== size * dpr) { canvas.width = size * dpr; canvas.height = size * dpr; }
  const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, size, size);
  const z = (size * 0.86) / Math.max(asset.cell[0], asset.cell[1]);
  ctx.translate(size / 2, size / 2); ctx.scale(z, z);
  drawAssetPreview(ctx, asset, animName, t, {}, false);
}

// ------------------------------------------------------------ exportação
const makeCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function save(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const saveJson = (o, name) => save(new Blob([JSON.stringify(o, null, 2)], { type: 'application/json' }), name);

export function downloadCharacterSheet(ch) {
  const { canvas, meta } = renderCharacterSheet(makeCanvas, ch), px = meta.frameWidth;
  canvas.toBlob((b) => save(b, `${ch.id}.png`));
  saveJson({
    id: ch.id, name: ch.name, folder: ch.folder, spritesheet: `${ch.id}.png`, initialDirection: '+X (direita, ângulo 0)',
    origin: { x: px / 2, y: px / 2 }, frameWorldUnits: ch.frame.cell, pixelsPerUnit: ch.frame.ppu, animationOrder: animationOrder(ch),
    sheet: { width: meta.width, height: meta.height, frameWidth: px, frameHeight: px }, animations: meta.animations, unavailable: ch.unavailable,
  }, `${ch.id}.json`);
}
export function downloadAssetSheet(asset) {
  const { canvas, meta } = renderAssetSheet(makeCanvas, asset);
  canvas.toBlob((b) => save(b, `${asset.id}.png`));
  saveJson({ ...meta, spritesheet: `${asset.id}.png` }, `${asset.id}.json`);
}
export { allAssets };
