// Punho de Pedra — mutante sem camisa com um braço direito colossal de rocha e um braço
// esquerdo minúsculo. Cabeça pequena de testa pesada, crista de cabelo e presas.
// `charge` (0..1) ergue o punho gigante (cresce e se afasta do chão, sombra no chão);
// `swing` projeta o punho para a frente.
import { beginBody, endBody, ell, circ, line, limb, poly, glow, mix, fl } from '../../../shared/zombieBase.js';
import { palette } from './palette.js';

export const FIST_REST = [15, 19.5];

export function drawStoneFist(ctx, z, pal = palette) {
  const b = beginBody(ctx, z, { shadow: [1, 4, 17, 15] });
  if (!b) return;
  const ph = z.walk, f = b.flash, c = z.charge, sw = z.swing;
  const skin = fl(z, pal.skin), rock = fl(z, pal.rock);

  // braço esquerdo minúsculo
  const lx = 8 + Math.sin(ph) * 2 + sw * 2;
  limb(ctx, 0, -11.5, lx, -13.4, -1.4, 3.2, skin); circ(ctx, lx, -13.4, 1.9, skin);

  // braço-rocha gigante
  const fxp = FIST_REST[0] + Math.sin(ph + Math.PI) * 2 + sw * 12 - c * 6, fyp = FIST_REST[1] - sw * 6 - c * 3, fs = 1 + c * 0.45;
  if (c > 0.05) ell(ctx, FIST_REST[0] + 3, FIST_REST[1] + 4, 9, 7, `rgba(0,0,0,${0.28 * c})`);  // sombra do punho no chão
  limb(ctx, 0, 12, fxp, fyp, 3, 11, skin);
  limb(ctx, 1, 12.4, fxp, fyp, 3, 7.6, rock);
  circ(ctx, fxp, fyp, 8.8 * fs, fl(z, pal.rockDark));
  circ(ctx, fxp + 0.4, fyp, 7.6 * fs, rock);
  if (!f) {
    for (let i = 0; i < 4; i++) circ(ctx, fxp + 5.6 * fs, fyp + (i - 1.5) * 3.7 * fs, 2.5 * fs, pal.rockLight);   // nós dos dedos
    ctx.strokeStyle = pal.glow; ctx.lineWidth = 0.8 * fs; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.globalAlpha *= 0.6 + 0.4 * c;
    ctx.beginPath(); ctx.moveTo(fxp - 4 * fs, fyp - 3 * fs); ctx.lineTo(fxp - 1 * fs, fyp); ctx.lineTo(fxp - 3 * fs, fyp + 3.6 * fs); ctx.moveTo(fxp, fyp - 5 * fs); ctx.lineTo(fxp + 1.4 * fs, fyp - 2 * fs); ctx.stroke();
    ctx.globalAlpha /= 0.6 + 0.4 * c;
    if (c > 0.2) glow(ctx, fxp, fyp, 12 * fs, pal.glow, 0.3 * c);
  }
  // tronco assimétrico
  ell(ctx, 0, 0, 9.2, 15.2, skin);
  ell(ctx, -1, 13, 7, 6, fl(z, mix(pal.skin, pal.rock, 0.5)));                 // ombro direito inchado
  if (!f) {
    for (const [x, y, r] of [[-2, 15, 2.6], [1, 11, 2], [-3, 10.6, 1.8]]) circ(ctx, x, y, r, pal.rockLight);
    line(ctx, 2, -9, 1, 9, 0.7, '#6f5a48', 'butt'); ell(ctx, 3.4, -6, 3, 2.2, '#8f7a64', 0.3);
    line(ctx, -9, -11, -9, 9, 2.6, pal.pants, 'butt');   // cós da calça nas costas
    line(ctx, 3, -4, 6, -7, 0.9, '#7a4a3a'); // cicatriz
  }
  // cabeça pequena
  const hx = 6.4;
  ell(ctx, hx, 0, 6, 6.4, skin);
  if (!f) {
    ell(ctx, hx - 1, 0, 5, 1.8, pal.hair);                                    // crista
    line(ctx, hx + 3.6, -4.6, hx + 3.6, 4.6, 1.9, pal.brow, 'butt');           // testa pesada
    for (const s of [-1, 1]) { circ(ctx, hx + 5, s * 2.4, 0.95, pal.eye); poly(ctx, [[hx + 6.4, s * 1.2], [hx + 8.4, s * 1.9], [hx + 6.4, s * 2.6]], pal.tusk); }
    line(ctx, hx + 6.2, -1.2, hx + 6.2, 1.2, 0.8, pal.mouth, 'butt');
  }
  endBody(ctx);
}
