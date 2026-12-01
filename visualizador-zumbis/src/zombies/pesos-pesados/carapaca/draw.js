// Carapaça — armadura ORGÂNICA: placas de quitina marrom (como tatu-bola) nascendo da carne.
// `armor` (0..1) = quantas placas estão presentes. Placas ausentes mostram carne viva;
// placas em regeneração brilham em âmbar e crescem. Cabeça de besouro com mandíbulas e
// quatro olhos âmbar. Visualmente oposta ao Blindado (metal) e ao Tanque (equipamento).
import { beginBody, endBody, ell, circ, line, limb, poly, glow, clamp, easeOutBack, fl } from '../../../shared/zombieBase.js';
import { palette } from './palette.js';

export const PLATES = [[-8.2, 0, 4.4, 13.6], [-3.2, 0, 4.8, 14.8], [1.8, 0, 4.8, 14.2], [6.4, 0, 3.9, 11.6], [0.6, -15.8, 6.6, 5.4], [0.6, 15.8, 6.6, 5.4]];

export function drawCarapace(ctx, z, pal = palette) {
  const b = beginBody(ctx, z, { shadow: [1, 4, 19, 17] });
  if (!b) return;
  const ph = z.walk, f = b.flash, m = z.mouth, sw = z.swing, N = PLATES.length, flesh = fl(z, pal.flesh);

  for (const s of [-1, 1]) {   // braços com antebraço encouraçado e garras
    const hx = 12.5 + sw * 10 + Math.sin(ph + (s > 0 ? Math.PI : 0)) * 2.4, hy = s * 14.6;
    limb(ctx, 0, s * 14.4, hx, hy, s * 1.4, 6.6, flesh);
    if (z.armor > 0.45) { ell(ctx, hx * 0.62, hy * 0.97, 4.8, 3, fl(z, pal.plate), s * 0.15); ell(ctx, hx * 0.58, hy * 0.97, 2.6, 1.6, fl(z, pal.plateLight), s * 0.15); }
    if (!f) for (const k of [-1.6, 0, 1.6]) poly(ctx, [[hx + 1, hy + k - 0.9], [hx + 6.4, hy + k * 1.5], [hx + 1, hy + k + 0.9]], pal.spike);
    circ(ctx, hx, hy, 3.1, flesh);
  }
  ell(ctx, 0, 0, 11, 16.2, flesh);
  PLATES.forEach(([x, y, rx, ry], i) => {
    const k = clamp(z.armor * N - i);
    if (k < 1) {   // carne viva exposta onde falta placa
      ell(ctx, x, y, rx, ry, fl(z, pal.raw));
      if (!f) for (const d of [-0.5, 0, 0.5]) line(ctx, x - rx * 0.7, y + d * ry * 0.8, x + rx * 0.7, y + d * ry * 0.8, 0.6, pal.rawDark, 'butt');
    }
    if (k > 0) {
      const sc = Math.min(1.08, easeOutBack(k));
      ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
      ell(ctx, 0, 0, rx, ry, fl(z, pal.plate));
      if (!f) {
        ctx.strokeStyle = pal.plateEdge; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, 6.3); ctx.stroke();
        ell(ctx, -rx * 0.25, 0, rx * 0.5, ry * 0.8, pal.plateLight);
        line(ctx, 0, -ry * 0.85, 0, ry * 0.85, 0.6, pal.plateEdge, 'butt');
      }
      ctx.restore();
      if (k < 1 && !f) glow(ctx, x, y, Math.max(rx, ry) * 1.1, pal.glow, 0.75 * (1 - k) + 0.15);
      if (i >= 4 && k > 0.8 && !f) poly(ctx, [[x - 1.6, y + Math.sign(y) * ry * 0.8], [x, y + Math.sign(y) * (ry + 4.2)], [x + 1.6, y + Math.sign(y) * ry * 0.8]], pal.spike);   // espinhos nos ombros
    }
  });
  // cabeça de besouro
  const hx = 7.8;
  ell(ctx, hx, 0, 6.4, 6.2, fl(z, pal.plate));
  if (!f) {
    ctx.strokeStyle = pal.plateEdge; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.ellipse(hx, 0, 6.4, 6.2, 0, 0, 6.3); ctx.stroke();
    ell(ctx, hx - 1, 0, 3.8, 4.4, pal.plateLight);
    line(ctx, hx - 6, 0, hx + 3, 0, 1.1, pal.plateEdge, 'butt');
    for (const s of [-1, 1]) {   // mandíbulas
      ctx.strokeStyle = pal.spike; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(hx + 4.6, s * 2.4); ctx.quadraticCurveTo(hx + 9.6 + m * 1.5, s * (5 + m * 2), hx + 11.6, s * (0.8 + m * 2)); ctx.stroke();
      circ(ctx, hx + 3.6, s * 2.2, 0.9, pal.eye); circ(ctx, hx + 1.6, s * 4, 0.7, pal.eye);
    }
    ell(ctx, hx + 5.4, 0, 1.2 + m * 1.4, 2, pal.mouth);
  }
  endBody(ctx);
}
