// Explosivo (explosive) — corpo grotescamente inchado, prestes a estourar. Macacão laranja
// esticado, botões saltando, rachaduras incandescentes e bolhas na pele; cabeça pequena
// encravada na frente da barriga, olhos esbugalhados. `special` (0..1) incha e acende as
// rachaduras até estourar.
import { beginBody, endBody, ell, circ, line, limb, glow, mix, fl } from '../../../shared/zombieBase.js';
import { palette } from './palette.js';

export function drawExplosive(ctx, z, pal = palette) {
  const b = beginBody(ctx, z, { shadow: [1, 4, 14, 12] });
  if (!b) return;
  const ph = z.walk, sp = z.special, f = b.flash, tm = z.time * 8;
  const g = 1 + sp * 0.4 + z.breath * 0.02;
  const skin = fl(z, pal.skin), cloth = fl(z, mix(pal.cloth, '#fff0a0', sp * 0.5));
  const flick = 0.55 + 0.45 * Math.sin(tm * (1 + sp * 3));

  for (const s of [-1, 1]) {   // bracinhos minúsculos esticados pela barriga
    const hx = 9 + z.swing * 3 + Math.sin(ph + (s > 0 ? Math.PI : 0)) * 1.8, hy = s * 12.2 * g;
    limb(ctx, 3, s * 10 * g, hx, hy, s * 1.2, 2.8, skin);
    circ(ctx, hx, hy, 1.6, skin);
  }
  if (sp > 0.05 && !f) glow(ctx, 0, 0, 22 * g, pal.glow, (0.25 + 0.55 * sp) * flick);
  ell(ctx, 0, 0, 10.5 * g, 13 * g, cloth);
  if (!f) {
    ell(ctx, -2 * g, -3 * g, 5 * g, 6 * g, pal.clothLight, 0.3); // brilho da pele esticada
    ctx.strokeStyle = mix(pal.crack, '#ffffff', sp * 0.6); ctx.lineWidth = 0.9 + sp * 0.9; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.globalAlpha *= 0.55 + 0.45 * flick;
    const cr = [[[0, 0], [3, -3], [2, -7], [5, -10]], [[0, 0], [-4, 2], [-8, 1], [-9, 5]], [[0, 0], [4, 3], [8, 4], [9, 8]], [[0, 0], [-2, -5], [-6, -7], [-8, -11]], [[1, 2], [0, 7], [-3, 10]]];
    for (const c of cr) { ctx.beginPath(); c.forEach(([x, y], i) => (i ? ctx.lineTo(x * g, y * g) : ctx.moveTo(x * g, y * g))); ctx.stroke(); }
    ctx.globalAlpha /= 0.55 + 0.45 * flick;
    for (const [x, y, r] of [[5, 6, 1.5], [-6, -4, 1.9], [-3, 8, 1.2], [6, -6, 1.3]]) { circ(ctx, x * g, y * g, r, 'rgba(255,230,140,0.55)'); }
    circ(ctx, 4 * g, 0, 0.9, pal.button); circ(ctx, -5 * g, 3 * g, 0.9, pal.button);   // botões prestes a saltar
    ctx.strokeStyle = pal.vein; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(7 * g, -2); ctx.quadraticCurveTo(9 * g, 2, 6 * g, 5 * g); ctx.stroke();
  }
  // cabeça pequena encravada na frente
  const hx = 10.2 * g;
  circ(ctx, hx, 0, 4.2, skin);
  if (!f) {
    line(ctx, hx - 3, -2, hx - 4.6, -3.4, 0.8, pal.hair); line(ctx, hx - 3, 2, hx - 4.6, 3.4, 0.8, pal.hair);   // fiapos de cabelo
    circ(ctx, hx + 2.2, -2.4, 1.9, pal.eye); circ(ctx, hx + 2.4, 2.4, 1.5, pal.eye);                              // olhos esbugalhados
    circ(ctx, hx + 2.8, -2.4, 0.6, '#c0392b'); circ(ctx, hx + 2.8, 2.4, 0.5, '#c0392b');
    ell(ctx, hx + 3.6, 0, 0.8 + z.mouth, 1.5, pal.mouth);
    if (sp > 0.2) glow(ctx, hx + 3.6, 0, 4, pal.crack, 0.6 * sp);
  }
  endBody(ctx);
}
