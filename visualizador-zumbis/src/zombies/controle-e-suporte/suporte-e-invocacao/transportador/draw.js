// Transportador — entregador com uma gaiola de arame nas costas (as criaturas carregadas
// são assets separados desenhados por cima da gaiola). Gorro de lã com pompom, barba por
// fazer, olhos vermelhos cansados, colete refletivo. `special` (0..1) abre a porta da gaiola.
import { beginBody, endBody, ell, circ, line, rrect, fl } from '../../../../shared/zombieBase.js';
import { palette } from './palette.js';

export const CAGE_SLOTS = [[-8.4, -4.4], [-9.4, 3.8], [-11.8, -0.4]]; // posições (espaço do corpo) das criaturas carregadas

export function drawCarrier(ctx, z, pal = palette) {
  const b = beginBody(ctx, z, { shadow: [-2, 3, 14, 11] });
  if (!b) return;
  const ph = z.walk, sp = z.special, m = z.mouth, f = b.flash;
  const skin = fl(z, pal.skin), jacket = fl(z, pal.jacket);
  const reach = 6 + z.swing * 9;

  for (const s of [-1, 1]) {
    const hx = reach + Math.sin(ph + (s > 0 ? Math.PI : 0)) * 2.6;
    line(ctx, 0, s * 8.4, hx, s * 8.4, 3.8, jacket);
    circ(ctx, hx, s * 8.4, 2.1, fl(z, pal.glove));
  }
  ell(ctx, 0, 0, 7.2, 11.2, jacket);
  if (!f) {
    line(ctx, -2.4, -9, -2.4, 9, 1.2, pal.stripe, 'butt'); line(ctx, 2.2, -9.4, 2.2, 9.4, 1.2, pal.stripe, 'butt'); // faixas refletivas
  }
  // gaiola de arame
  rrect(ctx, -15, -9.6, 10.4, 19.2, 1.5, 'rgba(18,20,24,0.78)', fl(z, pal.cage), 1.3);
  if (!f) {
    ctx.strokeStyle = pal.mesh; ctx.lineWidth = 0.4;
    for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-15 + i * 2.1, -9.6); ctx.lineTo(-15 + i * 2.1, 9.6); ctx.stroke(); }
    for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-15, -9.6 + i * 3.2); ctx.lineTo(-4.6, -9.6 + i * 3.2); ctx.stroke(); }
    line(ctx, -15, -9.6, -15, 9.6, 0, 'rgba(0,0,0,0)');
  }
  // porta traseira (dobradiça no canto +y) abre com `special`
  const a = sp * 1.7;
  ctx.save(); ctx.translate(-15, 9.6); ctx.rotate(a);
  line(ctx, 0, 0, 0, -19.2, 1.6, fl(z, pal.cage), 'butt');
  if (!f) { ctx.strokeStyle = pal.mesh; ctx.lineWidth = 0.4; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, -i * 3.2); ctx.lineTo(-2, -i * 3.2); ctx.stroke(); } }
  ctx.restore();
  // cabeça com gorro de lã
  const hx = 3.4;
  ell(ctx, hx, 0, 5.2, 5.6, skin);
  if (!f) {
    ell(ctx, hx + 4, 0, 2.2, 3.8, pal.beard);                                    // barba
    for (const s of [-1, 1]) { circ(ctx, hx + 3, s * 2.4, 0.95, pal.eye); }
    ell(ctx, hx + 5, 0, 0.9 + m, 1.4, pal.mouth);
  }
  circ(ctx, hx - 0.8, 0, 4.9, fl(z, pal.beanie));
  if (!f) {
    for (let i = -2; i <= 2; i++) line(ctx, hx - 4.4 + Math.abs(i) * 0.3, i * 1.8, hx + 2.6 - Math.abs(i) * 0.3, i * 1.8, 0.8, pal.beanieStripe, 'butt');
    circ(ctx, hx - 1.4, 0, 1.9, pal.pom); circ(ctx, hx - 1.8, -0.5, 1, '#ffffff');
  }
  endBody(ctx);
}
