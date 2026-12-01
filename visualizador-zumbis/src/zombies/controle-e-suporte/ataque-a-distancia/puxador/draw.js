// Puxador (Arremessador) — pescador de pele azul-acinzentada, ombros largos e curvados.
// Cabeça alta e estreita com crina escura, olhos de sapo laterais com pupila em fenda
// e uma boca-fenda enorme, de onde sai a língua (asset separado `tongue`).
import { beginBody, endBody, ell, circ, line, limb, rrect, blob, fl } from '../../../../shared/zombieBase.js';
import { palette } from './palette.js';

export function drawPuller(ctx, z, pal = palette) {
  const b = beginBody(ctx, z, { shadow: [0, 3, 13, 11] });
  if (!b) return;
  const ph = z.walk, m = z.mouth;
  const skin = fl(z, pal.skin), shirt = fl(z, pal.shirt), vest = fl(z, pal.vest);

  for (const s of [-1, 1]) { // braços longos com mãos grandes de dedos compridos
    const hx = 9 + z.swing * 9 + Math.sin(ph + (s > 0 ? Math.PI : 0)) * 2.6, hy = s * 10.4;
    limb(ctx, 0, s * 8, hx, hy, -s * 2.6, 3.4, skin);
    if (!b.flash) for (const k of [-1.5, -0.5, 0.5, 1.5]) line(ctx, hx, hy, hx + 3.8, hy + k * 1.2, 0.8, pal.nail);
  }
  ell(ctx, 0, 0, 7.8, 12.2, shirt);
  ell(ctx, -1, -9.6, 3.4, 3, skin); ell(ctx, -1, 9.6, 3.4, 3, skin);   // ombros curvados
  ell(ctx, 0, 0, 5.4, 10, vest);                                         // colete de pescador
  if (!b.flash) {
    rrect(ctx, -2.4, -6.5, 3.6, 3.4, 0.6, '#6d5330'); rrect(ctx, -2.4, 3.2, 3.6, 3.4, 0.6, '#6d5330');
    line(ctx, -4.5, -9, 4.2, 9, 1.8, pal.rope);                                   // corda atravessada
    ctx.strokeStyle = pal.rope; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(-2.6, 5.4, 2.6, 0, 6.3); ctx.stroke();
    ctx.strokeStyle = pal.hook; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(3, 8.6, 1.5, -1, 3.4); ctx.stroke(); // anzol
  }
  const hx = 5.8;
  if (!b.flash) {   // crina escura para trás
    blob(ctx, [[hx - 1, -5], [hx - 6, -4], [hx - 9, 0], [hx - 6, 4], [hx - 1, 5]], pal.mane);
    for (let i = -3; i <= 3; i++) line(ctx, hx - 5, i * 1.4, hx - 11 - Math.abs(i) * 0.7, i * 2.6 + Math.sin(ph + i) * 0.8, 1.1, pal.mane);
  }
  ell(ctx, hx, 0, 4.8, 6.5, skin);
  if (!b.flash) {
    for (const s of [-1, 1]) {   // olhos de sapo nas laterais
      circ(ctx, hx + 0.8, s * 6.2, 2.3, pal.skinDark); circ(ctx, hx + 1, s * 6.2, 1.5, pal.eye); ell(ctx, hx + 1.1, s * 6.2, 0.35, 1.2, pal.mouth);
    }
    const mw = 0.9 + m * 2.8;                                // boca-fenda
    line(ctx, hx + 4.8, -5.2, hx + 4.8, 5.2, 1.2, pal.mouth, 'butt');
    ell(ctx, hx + 4.5, 0, mw, 3.8 + m * 1.2, pal.mouth);
    if (m < 0.15) { circ(ctx, hx + 5.6, 0, 1.9, pal.tongue); circ(ctx, hx + 6.2, 0.3, 1.1, pal.tongueDark); } // língua enrolada
    else ell(ctx, hx + 4.8, 0, mw * 0.75, 2.6, pal.tongue);
  }
  endBody(ctx);
}
