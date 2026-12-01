// Fúngico — civil tomado por fungos. Cabeça disforme com um grande chapéu de cogumelo
// brotando de um lado, olhos ciano desiguais, boca coberta de micélio; cogumelos
// roxos e turquesa nas costas e ombros, fungos "orelha-de-pau" nos braços.
// `special` (0..1) faz os cogumelos incharem (crescimento).
import { beginBody, endBody, ell, circ, line, rng, glow, mix, fl } from '../../../../shared/zombieBase.js';
import { palette } from './palette.js';

function shroom(ctx, x, y, r, cap, spot, seed, flash) {
  circ(ctx, x, y, r * 1.12, flash ? '#ddd' : mix(cap, '#000000', 0.4));
  circ(ctx, x, y, r, flash ? '#fff' : cap);
  if (flash) return;
  circ(ctx, x - r * 0.2, y - r * 0.2, r * 0.6, mix(cap, '#ffffff', 0.2));
  const R = rng(seed);
  for (let i = 0; i < 3; i++) circ(ctx, x + (R() - 0.5) * r * 1.1, y + (R() - 0.5) * r * 1.1, r * 0.16, spot);
}

export function drawFungal(ctx, z, pal = palette) {
  const b = beginBody(ctx, z, { shadow: [1, 3, 12, 10] });
  if (!b) return;
  const ph = z.walk, gr = 1 + z.special * 0.75, m = z.mouth, f = b.flash;
  const skin = fl(z, pal.skin), jacket = fl(z, pal.jacket);
  const reach = 6.5 + z.swing * 9;

  for (const s of [-1, 1]) {
    const hx = reach + Math.sin(ph + (s > 0 ? Math.PI : 0)) * 2.8;
    line(ctx, 0, s * 8.4, hx, s * 8.4, 3.7, skin);
    if (!f) { ell(ctx, hx * 0.5, s * 10.3, 2, 1.2, pal.shelf, s * 0.3); ell(ctx, hx * 0.8, s * 10.1, 1.4, 0.9, pal.shelf, s * 0.3); circ(ctx, hx, s * 8.4, 2, pal.mold); }
  }
  ell(ctx, 0, 0, 7.2, 11.4, jacket);
  if (!f) {
    ell(ctx, -3, 5.2, 3.2, 2.3, pal.mold, 0.5); circ(ctx, 2, -6, 1.7, pal.mold); circ(ctx, 1.4, 3.4, 1, pal.mold);
    ctx.strokeStyle = pal.thread; ctx.lineWidth = 0.5; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-5 + i, -2 + i * 0.5); ctx.lineTo(-7 + i * 0.4, 4 + Math.sin(i + z.time * 2) * 1.5); ctx.stroke(); }
  }
  shroom(ctx, -5.5, -5.2, 3.5 * gr, pal.cap1, pal.spot, 3, f);   // cogumelos nas costas e ombros
  shroom(ctx, -6.2, 4.2, 2.9 * gr, pal.cap2, pal.spot, 4, f);
  shroom(ctx, -2.4, 9, 2 * gr, pal.cap1, pal.spot, 5, f);
  shroom(ctx, -3.4, -9.4, 1.9 * gr, pal.cap2, pal.spot, 6, f);
  shroom(ctx, -9, 0, 1.9 * gr, pal.cap2, pal.spot, 7, f);

  const hx = 3.6;
  ell(ctx, hx, 0, 5.2, 5.6, skin);                               // cabeça disforme
  if (!f) { circ(ctx, hx + 0.4, -5.3, 1.6, mix(pal.skin, '#000000', 0.2)); circ(ctx, hx - 1, 5.5, 2, pal.mold); }
  shroom(ctx, hx - 1.4, -2.4, 4.1 * gr, pal.cap1, pal.spot, 8, f); // grande chapéu na cabeça
  shroom(ctx, hx - 2.8, 3, 2.1 * gr, pal.cap2, pal.spot, 9, f);
  if (!f) {
    glow(ctx, hx + 3.2, -2.2, 4, pal.eye, 0.5); circ(ctx, hx + 3.2, -2.2, 1.5, pal.eye);   // olhos ciano desiguais
    circ(ctx, hx + 2.8, 2.6, 0.95, pal.eye);
    ell(ctx, hx + 4.4, 0.4, 1.1 + m, 2, pal.mouth);
    ctx.strokeStyle = pal.thread; ctx.lineWidth = 0.55; ctx.lineCap = 'round';          // micélio na boca
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(hx + 4.6, i * 0.8); ctx.lineTo(hx + 7 + (i % 2), i * 1.7 + Math.sin(z.time * 3 + i) * 0.5); ctx.stroke(); }
  }
  endBody(ctx);
}
