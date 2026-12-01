// Tanque (tank) — enorme jogador de futebol americano: tronco largo, ombreiras gigantes,
// braços grossos e capacete azul com listra central e grade protetora (olhos amarelos
// brilhando atrás das barras). Silhueta grande e retangular.
import { beginBody, endBody, ell, circ, line, limb, rrect, fl } from '../../../shared/zombieBase.js';
import { palette } from './palette.js';

export function drawTank(ctx, z, pal = palette) {
  const b = beginBody(ctx, z, { shadow: [1, 4, 19, 17] });
  if (!b) return;
  const ph = z.walk, f = b.flash, sw = z.swing;
  const skin = fl(z, pal.skin), jersey = fl(z, pal.jersey), pad = fl(z, pal.pad);

  for (const s of [-1, 1]) {   // braços grossos e punhos enfaixados
    const hx = 13 + sw * 11 + Math.sin(ph + (s > 0 ? Math.PI : 0)) * 2.4, hy = s * 17.4;
    limb(ctx, 0, s * 17.4, hx, hy, s * 1.2, 7, jersey);
    circ(ctx, hx, hy, 4.2, skin);
    if (!f) { line(ctx, hx - 2, hy - 3.6, hx - 2, hy + 3.6, 1, pal.tape, 'butt'); line(ctx, hx - 0.2, hy - 3.8, hx - 0.2, hy + 3.8, 1, pal.tape, 'butt'); }
  }
  ell(ctx, 0, 0, 10, 17.8, jersey);   // tronco largo e raso: o contrário do Blindado (fundo e quadrado)
  if (!f) {
    rrect(ctx, -9.4, -4.4, 5, 8.8, 0.8, pal.number);                       // número nas costas
    line(ctx, -8.4, -2.4, -5.8, -2.4, 0.9, pal.jersey, 'butt'); line(ctx, -8.4, 0, -5.8, 0, 0.9, pal.jersey, 'butt'); line(ctx, -8.4, 2.4, -5.8, 2.4, 0.9, pal.jersey, 'butt');
  }
  for (const s of [-1, 1]) {   // ombreiras gigantes
    ell(ctx, -0.5, s * 17.2, 9, 7.8, pad);
    if (!f) { ell(ctx, -1.6, s * 18.2, 6, 4.4, pal.padShade, 0); line(ctx, -8, s * 17.2, 7, s * 17.2, 0.7, '#8a8a8a', 'butt'); }
  }
  // capacete
  const hx = 6.8;
  circ(ctx, hx, 0, 7.4, fl(z, pal.helmet));
  if (!f) {
    rrect(ctx, hx - 7.4, -1.1, 14.6, 2.2, 0.8, pal.stripe);              // listra central
    for (const s of [-1, 1]) circ(ctx, hx - 0.4, s * 7, 1.3, pal.dark);   // furos de orelha
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(hx - 4, -4); ctx.lineTo(hx - 1, -2.6); ctx.moveTo(hx - 4.4, 3); ctx.lineTo(hx - 2, 4.6); ctx.stroke();  // riscos
    // grade da máscara
    ctx.strokeStyle = pal.mask; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(hx + 1, 0, 6.8, -1.15, 1.15); ctx.stroke();
    for (const y of [-3.4, 0, 3.4]) { ctx.beginPath(); ctx.moveTo(hx + 4.6, y * 1.05); ctx.lineTo(hx + 8.6, y * 0.9); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(hx + 5.6, 0, 3.4, -1.2, 1.2); ctx.stroke();
    for (const s of [-1, 1]) circ(ctx, hx + 5.6, s * 1.9, 0.8, pal.eye);
  }
  endBody(ctx);
}
