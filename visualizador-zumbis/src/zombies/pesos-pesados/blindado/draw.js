// Blindado (Juggernaut) — SWAT em armadura pesada, silhueta QUADRADA e profunda: mochila de
// energia atrás, placa peitoral com "para-choque" frontal, ombreiras retangulares e
// capacete em bloco com viseira em fenda brilhante.
// `charge` (0..1) = intensidade do impacto: as placas se deslocam, riscam e a viseira pisca.
import { beginBody, endBody, ell, circ, line, limb, rrect, glow, fl } from '../../../shared/zombieBase.js';
import { palette } from './palette.js';

export function drawJuggernaut(ctx, z, pal = palette) {
  const b = beginBody(ctx, z, { shadow: [1, 4, 19, 17] });
  if (!b) return;
  const ph = z.walk, f = b.flash, c = z.charge, sw = z.swing, shift = -c * 1.5;
  const armor = fl(z, pal.armor), plate = fl(z, pal.plate), mid = fl(z, pal.armorMid);

  for (const s of [-1, 1]) {   // braços blindados com manoplas enormes
    const hx = 12 + sw * 10 + Math.sin(ph + (s > 0 ? Math.PI : 0)) * 2.2, hy = s * 12.6;
    limb(ctx, 0, s * 12.6, hx, hy, s * 1, 7.4, armor);
    rrect(ctx, hx - 4.4, hy - 4.4, 10, 8.8, 2.6, plate, pal.strap, 0.6);
    if (!f) { for (const k of [-2.2, 0, 2.2]) line(ctx, hx + 2.4, hy + k, hx + 5, hy + k, 0.6, pal.plateLight, 'butt'); line(ctx, hx - 1, hy - 3.6, hx - 1, hy + 3.6, 0.6, pal.plateLight, 'butt'); }
  }
  // mochila de energia atrás (aprofunda a silhueta)
  rrect(ctx, -19, -9, 9.4, 18, 2.6, mid, pal.strap, 0.8);
  if (!f) {
    for (const y of [-5.4, -1.8, 1.8, 5.4]) line(ctx, -18, y, -12, y, 0.8, pal.strap, 'butt');
    circ(ctx, -14.4, 0, 1.6, pal.visor); rrect(ctx, -16, -8, 1.6, 16, 0.6, pal.trim);
  }
  ell(ctx, 0, 0, 10.6, 15.2, armor);
  rrect(ctx, -11.2, -6.4, 5.4, 12.8, 1.6, mid);
  if (!f) { line(ctx, -9.9, -4.4, -9.9, 4.4, 0.9, pal.trim, 'butt'); line(ctx, -8, -4.4, -8, 4.4, 0.9, pal.trim, 'butt'); }
  // placa peitoral + para-choque frontal
  rrect(ctx, -5.4 + shift, -11.4, 16.4, 22.8, 4.2, plate, pal.strap, 0.8);
  rrect(ctx, 6.6 + shift, -8.6, 5.8, 17.2, 2.4, mid, pal.strap, 0.7);
  if (!f) {
    line(ctx, -1.6 + shift, -10.4, -1.6 + shift, 10.4, 0.7, pal.strap, 'butt'); line(ctx, 3 + shift, -10.4, 3 + shift, 10.4, 0.7, pal.strap, 'butt');
    for (const [x, y] of [[-3.4, -9], [9.6, -7], [-3.4, 9], [9.6, 7]]) circ(ctx, x + shift, y, 0.9, pal.rivet);
    if (c > 0.05) { line(ctx, 1 + shift, -7, 5 + shift, -2, 1, '#aab6c4'); line(ctx, 2 + shift, 4, 6 + shift, 7, 0.9, '#aab6c4'); }
  }
  for (const s of [-1, 1]) {   // ombreiras retangulares (mais estreitas que a do Tanque)
    rrect(ctx, -5.6, s > 0 ? 8.4 : -17.6, 11.6, 9.2, 3.2, plate, pal.strap, 0.8);
    if (!f) { rrect(ctx, -3.6, s > 0 ? 10 : -16, 7.6, 5.8, 2, mid); circ(ctx, -1, s * 13, 0.9, pal.rivet); circ(ctx, 3.6, s * 13, 0.9, pal.rivet); }
  }
  // capacete em bloco com viseira
  const hx = 8.2;
  rrect(ctx, hx - 7.4, -8.2, 15.4, 16.4, 5.2, armor, pal.strap, 0.8);
  rrect(ctx, hx - 6.2, -6.8, 12.4, 13.6, 4, plate);
  if (!f) {
    line(ctx, hx - 6, 0, hx + 1.6, 0, 1.2, armor, 'butt');
    for (const s of [-1, 1]) { circ(ctx, hx - 2.4, s * 4.8, 0.8, pal.rivet); line(ctx, hx - 4.4, s * 2.4, hx - 1.4, s * 2.4, 0.5, pal.strap, 'butt'); }
    rrect(ctx, hx + 2.2, -5.6, 5.2, 11.2, 2, pal.visorDark);
    glow(ctx, hx + 4.8, 0, 7 + c * 5, pal.visor, 0.45 + c * 0.4);
    rrect(ctx, hx + 3.8, -4.4, 1.8, 8.8, 0.9, pal.visor);
  }
  endBody(ctx);
}
