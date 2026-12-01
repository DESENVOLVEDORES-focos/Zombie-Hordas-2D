// Parasita (Ninho) — cientista de jaleco cujas costas viraram um ninho: bolsa rosada
// cheia de buracos de onde minhocas espiam. Crânio rachado, cabelo ralo de um lado,
// um óculos quebrado, uma órbita ocupada por um verme e outro verme pendendo da boca.
// `special` abre os buracos do ninho (liberação das minhocas).
import { beginBody, endBody, ell, circ, line, limb, rrect, fl } from '../../../../shared/zombieBase.js';
import { palette } from './palette.js';

function wormTip(ctx, x, y, a, len, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a + 0.7) * len * 0.5, y + Math.sin(a + 0.7) * len * 0.5, x + Math.cos(a) * len, y + Math.sin(a) * len); ctx.stroke();
}

export function drawParasite(ctx, z, pal = palette) {
  const b = beginBody(ctx, z, { shadow: [0, 3, 12, 10] });
  if (!b) return;
  const ph = z.walk, sp = z.special, m = z.mouth, f = b.flash, tm = z.time * 3;
  const skin = fl(z, pal.skin), coat = fl(z, pal.coat), sac = fl(z, pal.sac);
  const reach = 6 + z.swing * 9;

  for (const s of [-1, 1]) {
    const hx = reach + Math.sin(ph + (s > 0 ? Math.PI : 0)) * 2.6;
    line(ctx, 0, s * 8.4, hx, s * 8.4, 3.8, coat);
    circ(ctx, hx, s * 8.4, 2, skin);
  }
  ell(ctx, 0, 0, 7.4, 11.6, coat);
  if (!f) {
    ell(ctx, 2, 5.4, 3, 2, pal.coatStain, 0.4); ell(ctx, -1, -4, 2, 1.4, pal.coatStain, -0.3);
    rrect(ctx, 1.8, -7, 2.8, 1.8, 0.4, pal.badge);
  }
  // ninho nas costas
  const g = 1 + sp * 0.18;
  circ(ctx, -6.6, 0, 5.4 * g, sac); circ(ctx, -5.4, -5.6, 3.5 * g, sac); circ(ctx, -5.6, 5.8, 3.7 * g, sac);
  if (!f) {
    const holes = [[-7.4, -1.6, 3.1], [-5.2, -5.8, 3.3], [-5.8, 5.6, 3.0], [-8.8, 2.8, 3.2]];
    holes.forEach(([x, y, a], i) => {
      circ(ctx, x, y, 1.1 + sp * 1.3, pal.hole);
      wormTip(ctx, x, y, a + (y < 0 ? -0.2 : 0.2) + (i % 2 ? Math.PI * 0.4 : 0), 2 + sp * 3 + (1 + Math.sin(tm + i * 2)) * 1.4, pal.worm);
    });
    ctx.strokeStyle = pal.sacDark; ctx.lineWidth = 0.6;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-6.4, 0, 3 + i * 0.9, 1.9 + i * 0.5, 3.4 + i * 0.4); ctx.stroke(); }
  }
  // cabeça
  const hx = 3.2;
  ell(ctx, hx, 0, 5.2, 5.5, skin);
  if (!f) {
    ctx.strokeStyle = '#4a3a30'; ctx.lineWidth = 0.7; ctx.lineJoin = 'round';          // crânio rachado
    ctx.beginPath(); ctx.moveTo(hx - 3, -2); ctx.lineTo(hx - 1.2, -0.5); ctx.lineTo(hx - 2.6, 1.2); ctx.lineTo(hx - 0.8, 2.8); ctx.stroke();
    for (let i = 0; i < 3; i++) line(ctx, hx - 3.4, 3.4 + i * 0.8, hx - 5.2, 4.6 + i * 1.2, 0.8, pal.hair);  // cabelo ralo de um lado
    circ(ctx, hx - 0.4, 5.3, 1, pal.hole); wormTip(ctx, hx - 0.4, 5.3, 1.2, 2.6 + Math.sin(tm) * 0.8, pal.worm);  // verme no ouvido
    ctx.strokeStyle = pal.glasses; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.arc(hx + 3.3, -2.3, 2, 0, 6.3); ctx.stroke();   // óculos quebrado
    circ(ctx, hx + 3.3, -2.3, 0.95, pal.eye);
    line(ctx, hx + 2, -3.4, hx + 4.5, -1.2, 0.5, pal.glasses);
    circ(ctx, hx + 3.1, 2.5, 1.4, pal.hole); wormTip(ctx, hx + 3.1, 2.5, 0.9, 2.2 + Math.sin(tm + 1) * 0.6, pal.worm);        // órbita com verme
    ell(ctx, hx + 4.6, 0.2, 1 + m * 1.4, 1.7, pal.mouth);
    wormTip(ctx, hx + 5.4, 0.2, 0.2, 2.6 + sp * 1.5, pal.worm);                                                          // verme na boca
  }
  endBody(ctx);
}
