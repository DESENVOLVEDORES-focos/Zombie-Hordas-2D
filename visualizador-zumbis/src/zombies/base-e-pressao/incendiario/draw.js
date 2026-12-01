// Incendiário — frentista de posto de gasolina chamuscado.
// Pele carbonizada com rachaduras brilhantes, macacão queimado, boné virado para trás
// (aba atrás), cabelo reduzido a brasas, mãos e ombros em chamas, boca cheia de fogo.
import { beginBody, endBody, ell, circ, line, rrect, glow, fl } from '../../../shared/zombieBase.js';
import { fireBlob } from '../../../shared/fx.js';
import { palette } from './palette.js';

export function drawIncendiary(ctx, z, pal = palette) {
  const b = beginBody(ctx, z, { shadow: [1, 3, 11, 10] });
  if (!b) return;
  const ph = z.walk, fire = 1 + z.special * 0.9 + z.swing * 0.4, tm = z.time * 5;
  const skin = fl(z, pal.skin), cloth = fl(z, pal.cloth);
  const reach = 6 + z.swing * 10 + (b.dead ? -3 : 0);

  for (const s of [-1, 1]) { // braços carbonizados com mãos em chamas
    const hx = reach + Math.sin(ph + (s > 0 ? Math.PI : 0)) * 2.5;
    line(ctx, 0, s * 8.6, hx, s * 8.6, 3.4, skin);
    if (!b.flash) {
      line(ctx, 1.5, s * 8.6, 3.3, s * 8.6, 0.8, pal.crack); line(ctx, 4.5, s * 8.6, 5.8, s * 8.6, 0.8, pal.crack);
      fireBlob(ctx, hx + 0.8, s * 8.6, 2.7 * fire, tm + s, 5 + s);
    }
  }
  ell(ctx, 0, 0, 7.2, 11, cloth); // macacão
  if (!b.flash) {
    ell(ctx, -3, -5.5, 3, 2.2, pal.soot, 0.4); ell(ctx, -2.5, 6, 2.6, 2, pal.soot, -0.3);
    ctx.strokeStyle = pal.crack; ctx.lineWidth = 0.9; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(1, -3.5); ctx.lineTo(3, -0.5); ctx.lineTo(1.6, 2.5); ctx.lineTo(3.4, 5); ctx.stroke();
    rrect(ctx, -2.5, -4.6, 4.8, 8.6, 1.2, '#222c3c');
    circ(ctx, 0, -2.4, 1.2, pal.patch);                      // logo do posto
    fireBlob(ctx, -1, -9.4, 2.6 * fire, tm + 1, 11);           // ombros em chamas
    fireBlob(ctx, -2, 9.2, 2.2 * fire, tm + 2, 12);
  }
  ell(ctx, 2.2, 0, 5.4, 5.8, skin); // cabeça deformada pelo calor
  if (!b.flash) {
    ell(ctx, 3.8, -3.2, 1.6, 1.1, pal.soot, 0.5);           // pele estourada
    for (const a of [2.3, 2.8, 3.4, 4.0]) {                  // cabelo reduzido a brasas
      const x = 2.2 + Math.cos(a) * 5.4, y = Math.sin(a) * 5.8;
      line(ctx, x, y, x + Math.cos(a) * 2, y + Math.sin(a) * 2, 0.9, pal.soot);
      circ(ctx, x + Math.cos(a) * 2.3, y + Math.sin(a) * 2.3, 0.6, pal.ember);
    }
    circ(ctx, 1, 0, 4.1, pal.cap);                           // boné chamuscado, aba para trás
    rrect(ctx, -8.4, -2.7, 5.6, 5.4, 2, '#5d2616');
    ell(ctx, 0.5, 1.4, 1.6, 1.1, pal.soot, 0.3);
    circ(ctx, 1, 0, 0.7, '#3d170d');
    for (const s of [-1, 1]) { glow(ctx, 6, s * 2.1, 3, pal.eye, 0.5); ell(ctx, 6, s * 2.1, 1.3, 0.9, pal.eye); }
    ell(ctx, 7.3, 0, 1.2 + z.mouth * 1.2, 2.2, pal.mouth);  // boca com fogo dentro
    circ(ctx, 7.3, 0, 0.9, '#ffd36b');
  }
  endBody(ctx);
}
