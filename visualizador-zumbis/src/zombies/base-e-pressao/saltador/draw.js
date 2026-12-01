// Saltador (Escalador) — acrobata urbano agachado, de capuz.
// Coxas enormes dobradas, braços longos com garras de escalada, mochila com corda
// e capuz pontudo com uma abertura escura, olhos amarelos e dentes serrilhados.
import { beginBody, endBody, ell, circ, line, limb, poly, rrect, blob, fl } from '../../../shared/zombieBase.js';
import { palette } from './palette.js';

export function drawLeaper(ctx, z, pal = palette) {
  const b = beginBody(ctx, z, { shadow: [0, 3, 12, 10] });
  if (!b) return;
  const ph = z.walk, air = z.special;
  const skin = fl(z, pal.skin), hood = fl(z, pal.hood), dark = fl(z, pal.hoodDark), pants = fl(z, pal.pants);

  // pernas: dobradas em agachamento; esticadas para trás durante o salto
  for (const s of [-1, 1]) {
    const st = Math.sin(ph + (s > 0 ? Math.PI : 0)) * 3;
    const fx = 5 - air * 16 + st;
    ell(ctx, (fx - 6) / 2 - 1, s * (8.6 - air * 3), 6.6, 3.3, pants, s * 0.15);
    ell(ctx, fx, s * (9.8 - air * 3.4), 3.2, 2.1, fl(z, pal.shoe));
  }
  // braços longos com garras
  for (const s of [-1, 1]) {
    const sw = Math.sin(ph + (s > 0 ? 0 : Math.PI)) * 2.4;
    const hx = 8 + z.swing * 11 + sw + air * 7, hy = s * (12.5 - air * 3);
    limb(ctx, 0, s * 7, hx, hy, -s * 3.2, 3, skin);
    if (!b.flash) for (const k of [-1, 0, 1]) line(ctx, hx, hy, hx + 3.2, hy + k * 1.7, 1, pal.claw);
  }
  // mochila com corda enrolada
  rrect(ctx, -9.4, -4.8, 5.8, 9.6, 2, fl(z, pal.pack));
  if (!b.flash) {
    ctx.strokeStyle = pal.rope; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(-6.5, 0, 2.7, 0, 6.3); ctx.stroke();
    ctx.beginPath(); ctx.arc(-6.5, 0, 1.5, 0, 6.3); ctx.stroke();
  }
  // tronco encurvado de moletom
  ell(ctx, 0, 0, 6.3, 8.6, dark);
  ell(ctx, 0.2, 0, 5.2, 7.2, hood);
  // capuz pontudo
  blob(ctx, [[1, -5.2], [6, -4.6], [10.5, -1.7], [11.6, 0], [10.5, 1.7], [6, 4.6], [1, 5.2], [-1.6, 0]], hood);
  if (!b.flash) {
    line(ctx, 0.5, 0, 5.5, 0, 0.8, dark, 'butt');
    ell(ctx, 8.4, 0, 3.4, 3.1, pal.mouth);                 // abertura do capuz
    for (const s of [-1, 1]) {                             // olhos amarelos em fenda
      ell(ctx, 8.8, s * 1.5, 1.2, 0.55, pal.eye, s * 0.45);
    }
    for (let i = -1; i <= 1; i++) poly(ctx, [[10.2, i * 1.5 - 0.7], [11.6 + z.mouth, i * 1.5], [10.2, i * 1.5 + 0.7]], pal.teeth); // presas
    line(ctx, 4.6, -1.3, 6.2, -3.2, 0.7, pal.rope); line(ctx, 4.6, 1.3, 6.2, 3.2, 0.7, pal.rope);
  }
  endBody(ctx);
}
