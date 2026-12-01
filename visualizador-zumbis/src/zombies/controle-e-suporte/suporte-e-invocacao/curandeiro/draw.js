// Curandeiro — médico/paramédico de jaleco branco com uma cruz verde luminosa nas costas.
// Touca cirúrgica verde, máscara pendurada no queixo, estetoscópio, olhos verdes suaves
// e uma seringa na mão. `special` (0..1) faz a cruz brilhar (emissão da cura).
import { beginBody, endBody, ell, circ, line, rrect, poly, glow, fl } from '../../../../shared/zombieBase.js';
import { palette } from './palette.js';

export function drawHealer(ctx, z, pal = palette) {
  const b = beginBody(ctx, z, { shadow: [1, 3, 12, 10] });
  if (!b) return;
  const ph = z.walk, sp = z.special, f = b.flash;
  const skin = fl(z, pal.skin), coat = fl(z, pal.coat);
  const reach = 6.5 + z.swing * 10 + z.lean * 0;
  const pulse = 0.35 + sp * 0.65;

  for (const s of [-1, 1]) {
    const hx = reach + Math.sin(ph + (s > 0 ? Math.PI : 0)) * 2.5, hy = s * 8.4;
    line(ctx, 0, s * 8.4, hx, hy, 3.6, coat);
    circ(ctx, hx, hy, 2, fl(z, pal.glove));
    if (s > 0 && !f) {   // seringa
      rrect(ctx, hx - 0.5, hy - 1, 6.2, 2, 0.7, pal.syringe, '#8aa', 0.4);
      rrect(ctx, hx + 0.6, hy - 0.6, 3.2, 1.2, 0.4, pal.liquid);
      line(ctx, hx + 5.6, hy, hx + 8.2, hy, 0.5, '#e8f0f2'); line(ctx, hx - 0.8, hy - 1.4, hx - 0.8, hy + 1.4, 0.8, '#8aa');
    }
  }
  // cauda longa do jaleco (alonga a silhueta para trás) e bolsa de primeiros socorros no quadril
  poly(ctx, [[-2, -9.4], [-13 + Math.sin(z.time * 4) * 0.6, -8], [-16, 0], [-13 + Math.sin(z.time * 4) * 0.6, 8], [-2, 9.4]], fl(z, '#d9dfd8'));
  if (!f) line(ctx, -4, 0, -15, 0, 0.6, '#b8c0b8', 'butt');
  ell(ctx, 0, 0, 7.6, 11.8, coat);
  rrect(ctx, -4.2, 9.2, 8.6, 6.2, 1.4, fl(z, pal.cap), '#1f5a4a', 0.6);
  if (!f) { rrect(ctx, -0.8, 10.2, 2.6, 0.9, 0.3, '#e8fff0'); rrect(ctx, -0.04, 9.4, 1.1, 2.6, 0.3, '#e8fff0'); line(ctx, -3, 9.6, 1, 6.6, 0.7, '#1f5a4a'); }
  if (!f) {
    glow(ctx, -2.8, 0, 10 + sp * 8, pal.cross, 0.35 * pulse);       // cruz luminosa nas costas
    rrect(ctx, -5.6, -1.3, 6, 2.6, 0.6, pal.cross); rrect(ctx, -3.5, -3.4, 2.6, 6.8, 0.6, pal.cross);
    line(ctx, 3.6, -9.2, 3.6, 9.2, 0.6, '#c8d0c8', 'butt');          // costura do jaleco
    ctx.strokeStyle = pal.steth; ctx.lineWidth = 0.9; ctx.lineCap = 'round';   // estetoscópio no pescoço
    ctx.beginPath(); ctx.arc(3.4, 0, 6.2, -1.3, 1.3); ctx.stroke();
    circ(ctx, 8.4, 3.8, 1.2, pal.steth);
  }
  const hx = 3.4;
  ell(ctx, hx, 0, 5.1, 5.3, skin);
  if (!f) {
    for (const s of [-1, 1]) { glow(ctx, hx + 3.2, s * 2.3, 3.2, pal.eye, 0.55); circ(ctx, hx + 3.2, s * 2.3, 1, pal.eye); }
    ell(ctx, hx + 4.8, 0, 1.4, 3.5, pal.mask);                       // máscara pendurada
    for (const s of [-1, 1]) line(ctx, hx + 4.1, s * 3.3, hx + 0.5, s * 5.1, 0.5, pal.mask);
  }
  circ(ctx, hx - 1.6, 0, 4.1, fl(z, pal.cap));                         // touca cirúrgica
  if (!f) { line(ctx, hx - 5.2, 0, hx + 1.8, 0, 0.6, '#1f5a4a', 'butt'); circ(ctx, hx - 5.6, -0.9, 0.8, pal.cap); circ(ctx, hx - 5.6, 0.9, 0.8, pal.cap); }
  endBody(ctx);
}
