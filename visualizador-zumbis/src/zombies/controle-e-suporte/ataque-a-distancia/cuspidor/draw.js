// Cuspidor (spitter) — operário de indústria química.
// Cabeça larga em forma de feijão, bochechas inchadas de ácido, boca em funil com poça
// de ácido escorrendo, olhos esbugalhados nas laterais, óculos de proteção na testa e
// bolsa de ácido na garganta. `special` incha as bochechas; `mouth` abre o funil.
import { beginBody, endBody, ell, circ, line, rrect, poly, glow, mix, fl } from '../../../../shared/zombieBase.js';
import { palette } from './palette.js';

export function drawSpitter(ctx, z, pal = palette) {
  const b = beginBody(ctx, z, { shadow: [1, 3, 12, 10] });
  if (!b) return;
  const ph = z.walk, sp = z.special, m = z.mouth;
  const skin = fl(z, pal.skin), shirt = fl(z, pal.shirt), apron = fl(z, pal.apron), glove = fl(z, pal.glove);
  const reach = 6 + z.swing * 7;

  for (const s of [-1, 1]) {
    const hx = reach + Math.sin(ph + (s > 0 ? Math.PI : 0)) * 2.5;
    line(ctx, 0, s * 8.2, hx, s * 8.2, 3.6, shirt);
    circ(ctx, hx, s * 8.2, 2.3, glove);
  }
  ell(ctx, 0, 0, 7, 11.2, shirt);
  rrect(ctx, -4.8, -7.6, 9.6, 15.2, 2.5, apron); // avental de borracha
  if (!b.flash) {
    circ(ctx, -1.5, -3, 1.6, pal.skin); circ(ctx, 1.5, 4, 1.2, pal.skin);       // furos de ácido
    circ(ctx, -3, 5.4, 0.9, pal.acid); circ(ctx, 2.6, -5.2, 0.8, pal.acid);      // respingos
  }
  // bolsa de ácido na garganta
  const sac = 1 + sp * 0.4;
  if (!b.flash) {
    glow(ctx, 4.2, 0, 9 * sac, pal.acid, 0.35 + sp * 0.3);
    ell(ctx, 4.2, 0, 3.6 * sac, 5.6 * sac, 'rgba(182,255,60,0.85)');
    circ(ctx, 3.4, -1.6, 0.9, '#e8ffb0'); circ(ctx, 5, 1.8, 0.6, '#e8ffb0');
  }
  // cabeça larga (feijão) com bochechas inchadas
  const hx = 6.8;
  ell(ctx, hx, 0, 4.8, 6.7, skin);
  for (const s of [-1, 1]) {
    circ(ctx, hx + 0.8, s * 6.3, 2.6 + sp * 1.7, fl(z, mix(pal.skin, pal.acid, 0.45)));
    if (!b.flash) circ(ctx, hx + 0.4, s * 6.3, 0.8 + sp, pal.acid);
  }
  if (!b.flash) {
    for (const s of [-1, 1]) {                                     // óculos pushados para a testa
      circ(ctx, hx - 2.4, s * 2.7, 2.1, pal.goggle); circ(ctx, hx - 2.4, s * 2.7, 1.1, '#fff3b0');
    }
    line(ctx, hx - 2.4, -6.6, hx - 2.4, 6.6, 1.6, pal.strap, 'butt');
    line(ctx, hx - 3.4, -2, hx - 1.5, -3.8, 0.5, '#5a4a1a');
    for (let i = -1; i <= 1; i++) line(ctx, hx - 4.6, i * 2, hx - 7, i * 2.6, 0.8, pal.hair); // fios ralos
    const mw = 2 + m * 3.2, mh = 3.6 + m * 2.4;                  // boca em funil
    ell(ctx, hx + 4.3, 0, mw, mh, pal.mouth);
    ell(ctx, hx + 4.8, 0, mw * 0.62, mh * 0.62, pal.acidDark);
    for (const s of [-1, 1]) poly(ctx, [[hx + 3.4, s * (mh - 0.2)], [hx + 4.3, s * (mh - 2)], [hx + 5.1, s * (mh - 0.2)]], pal.teeth);
    line(ctx, hx + 6.5 + m * 2, 0, hx + 8 + m * 3 + Math.sin(z.time * 6) * 0.6, 0.4, 1.1, pal.acid); // baba ácida
    for (const s of [-1, 1]) { circ(ctx, hx + 1.9, s * 4.9, 1.45, pal.eye); ell(ctx, hx + 2, s * 4.9, 0.3, 1.1, pal.mouth); }
  }
  endBody(ctx);
}
