// Inspirador — líder com casaco militar vermelho-escuro, capa, faixa e dragonas douradas,
// estandarte nas costas e um punho erguido. Cabeça de mandíbula quadrada, topete duro,
// sobrancelhas grossas, olhos vermelho-brasa e grito de comando.
// `special` (0..1) ergue o punho e o estandarte.
import { beginBody, endBody, ell, circ, line, limb, poly, rrect, blob, fl } from '../../../../shared/zombieBase.js';
import { palette } from './palette.js';

export function drawInspirer(ctx, z, pal = palette) {
  const b = beginBody(ctx, z, { shadow: [-1, 3, 13, 11] });
  if (!b) return;
  const ph = z.walk, sp = z.special, m = z.mouth, f = b.flash, w = Math.sin(z.time * 5) * 1.6;
  const skin = fl(z, pal.skin), coat = fl(z, pal.coat);

  // capa
  poly(ctx, [[-1, -9.4], [-9 - w, -12.4], [-15 - w, 0], [-9 - w, 12.4], [-1, 9.4]], fl(z, pal.cape));
  if (!f) { line(ctx, -2, -6, -12 - w, -2, 0.6, '#7a2220'); line(ctx, -2, 6, -12 - w, 2, 0.6, '#7a2220'); }
  // estandarte: haste atravessada nas costas e bandeira esvoaçante
  if (!f) {
    const top = -15 - sp * 1;
    line(ctx, -5, 11, -5, top, 1.2, pal.pole);
    poly(ctx, [[-5, top], [-19 - w, top + 1 + w * 0.2], [-18 - w, top + 9], [-5, top + 8]], pal.flag, pal.gold, 0.6);
    circ(ctx, -11.5, top + 4.5, 2.2, pal.gold); circ(ctx, -11.5, top + 4.5, 1, pal.flag);
  }
  // braços: direito marcha; esquerdo ergue o punho
  const hr = 6 + z.swing * 10 + Math.sin(ph) * 2.4;
  limb(ctx, 0, 8.4, hr, 9, 1.4, 3.6, coat); circ(ctx, hr, 9, 2.1, skin);
  const lx = 8 + sp * 6 + z.swing * 8, ly = -9.4 - sp * 4;
  limb(ctx, 0, -8.4, lx, ly, -2, 3.6, coat);
  circ(ctx, lx, ly, 2.8 + sp * 0.4, skin);
  if (!f) { line(ctx, lx - 1.6, ly - 1.6, lx - 1.6, ly + 1.6, 0.5, '#6f6850'); ell(ctx, lx - 2.4, ly, 1.1, 3.1, pal.gold); }
  // tronco, faixa e dragonas
  ell(ctx, 0, 0, 7.6, 11.6, coat);
  if (!f) {
    line(ctx, -5, -9, 5, 9, 2.2, pal.sash);
    for (const s of [-1, 1]) { circ(ctx, 0.2, s * 10.5, 2.6, pal.gold); circ(ctx, 0.2, s * 10.5, 1.2, '#b8902a'); for (let i = -1; i <= 1; i++) line(ctx, -1.6, s * 10.5 + i, -3.4, s * 10.5 + i * 1.3, 0.4, pal.gold); }
  }
  // cabeça de mandíbula quadrada
  const hx = 3.6;
  rrect(ctx, hx - 4.8, -5.2, 9.8, 10.4, 3.6, skin);
  if (!f) {
    ell(ctx, hx - 0.8, 0, 4.4, 2.1, pal.hair);                                 // topete duro
    for (const s of [-1, 1]) { ell(ctx, hx - 2.6, s * 3.6, 2.6, 1.7, pal.hair); }
    for (const s of [-1, 1]) {
      line(ctx, hx + 2, s * 4.4, hx + 4.6, s * 2.2, 1.1, pal.brow);               // sobrancelhas
      circ(ctx, hx + 3.9, s * 3.1, 1, pal.eye);
    }
    ell(ctx, hx + 4.4, 0, 0.9 + m * 1.2, 2.2 + m * 0.8, pal.mouth);
    line(ctx, hx + 3.2, 2.4, hx + 3.9, 4, 0.5, '#6a3a30');                        // cicatriz
  }
  endBody(ctx);
}
