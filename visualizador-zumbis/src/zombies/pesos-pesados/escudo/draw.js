// Escudo (Falange) — sobrevivente que carrega uma porta de metal como escudo, protegendo
// toda a frente do corpo. Capacete improvisado com uma panela, pneus de ombreira,
// correias cruzadas. `swing` projeta o escudo para a frente (golpe/empurrão);
// `charge` faz o escudo vibrar com o impacto.
import { beginBody, endBody, ell, circ, line, limb, rrect, fl } from '../../../shared/zombieBase.js';
import { palette } from './palette.js';

export function drawShieldbearer(ctx, z, pal = palette) {
  const b = beginBody(ctx, z, { shadow: [3, 4, 17, 17] });
  if (!b) return;
  const ph = z.walk, f = b.flash, sw = z.swing;
  const skin = fl(z, pal.skin), jacket = fl(z, pal.jacket);
  const sx = 13 + sw * 10 + Math.sin(z.time * 90) * z.charge * 0.9;

  for (const s of [-1, 1]) {   // braços seguram a porta pelas alças
    limb(ctx, 0, s * 10, sx - 2, s * 6, s * 1.4, 5, jacket);
    circ(ctx, sx - 2.4, s * 6, 2.6, skin);
  }
  ell(ctx, 0, 0, 10, 14.6, jacket);
  if (!f) {
    line(ctx, -7, -12, 7, 12, 1.4, pal.strap); line(ctx, -7, 12, 7, -12, 1.4, pal.strap);   // correias cruzadas
    for (const s of [-1, 1]) { ell(ctx, -1.4, s * 12.4, 5, 3.8, pal.tire); ell(ctx, -1.4, s * 12.4, 2.6, 1.8, '#4a4a50'); }  // ombreiras de pneu
  }
  // cabeça com panela
  const hx = 4.4;
  ell(ctx, hx, 0, 5.8, 6, skin);
  if (!f) {
    for (const s of [-1, 1]) { circ(ctx, hx + 3.9, s * 2.4, 1.2, pal.eye); circ(ctx, hx + 4.3, s * 2.4, 0.5, '#1a1a1a'); }
    ctx.strokeStyle = pal.teeth; ctx.lineWidth = 0.7; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(hx + 5.2, -2); for (let i = 0; i < 5; i++) ctx.lineTo(hx + 5.2 + (i % 2 ? 0.8 : -0.4), -2 + (i + 1) * 0.8); ctx.stroke();  // dentes cerrados
  }
  circ(ctx, hx - 1.4, 0, 5.2, fl(z, pal.pot));
  if (!f) {
    ctx.strokeStyle = pal.scrapDark; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(hx - 1.4, 0, 5.2, -1.4, 1.4); ctx.stroke();
    rrect(ctx, hx - 7.4, -1, 3.8, 2, 0.8, '#4a4f55');                              // cabo da panela
    for (const [x, y] of [[-1.6, -2.4], [-0.6, 2.2], [-3, 0.4]]) circ(ctx, hx + x, y, 0.5, '#d8dadc');
    ell(ctx, hx - 2, -2.4, 1.6, 1, 'rgba(0,0,0,0.25)', 0.4);                       // amassado
  }
  // escudo: porta de metal à frente do corpo
  rrect(ctx, sx - 2, -19, 6.4, 38, 1.8, fl(z, pal.scrapDark));
  rrect(ctx, sx - 1.2, -18.2, 4.2, 36.4, 1.4, fl(z, pal.scrap));
  if (!f) {
    for (const [y, h] of [[-12, 5], [4, 7], [11, 4]]) rrect(ctx, sx - 0.6, y, 3.2, h, 1, pal.rust);           // ferrugem
    for (const y of [-16, -8, 0, 8, 16]) circ(ctx, sx + 1, y, 0.7, '#c8cacc');                              // rebites
    rrect(ctx, sx + 0.6, -2.2, 1.6, 4.4, 0.8, pal.handle);                                                  // maçaneta
    line(ctx, sx - 1, -17, sx + 3, -17, 1, '#aab', 'butt'); line(ctx, sx - 1, 17, sx + 3, 17, 1, '#aab', 'butt');
    line(ctx, sx + 0.4, -5.4, sx + 2.6, -4, 0.5, '#4a4f55');                                                // amassado
  }
  endBody(ctx);
}
