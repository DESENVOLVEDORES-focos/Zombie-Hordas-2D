// Cegante (Fumaceiro) — figura coberta de fuligem, capa de chuva preta com capuz e máscara
// de gás de lentes âmbar e filtro redondo. Mangueiras ligam a máscara a um tanque nas
// costas que solta fumaça escura. `special` (0..1) aumenta a emissão de fumaça.
import { beginBody, endBody, ell, circ, line, rrect, glow, fl } from '../../../shared/zombieBase.js';
import { smokeBlob } from '../../../shared/fx.js';
import { palette } from './palette.js';

export function drawBlinder(ctx, z, pal = palette) {
  const b = beginBody(ctx, z, { shadow: [1, 3, 12, 10] });
  if (!b) return;
  const ph = z.walk, sp = z.special, f = b.flash, tm = z.time * 2.2;
  const coat = fl(z, pal.coat);
  const reach = 6 + z.swing * 9;

  for (const s of [-1, 1]) {
    const hx = reach + Math.sin(ph + (s > 0 ? Math.PI : 0)) * 2.6;
    line(ctx, 0, s * 8.4, hx, s * 8.4, 3.8, coat);
    circ(ctx, hx, s * 8.4, 2.1, fl(z, pal.glove));
    if (!f) smokeBlob(ctx, hx + 1, s * 8.4, 3 + sp * 2, pal.smoke, 0.5);
  }
  // tanque de fumaça nas costas
  rrect(ctx, -12.5, -5.4, 8, 10.8, 3, fl(z, pal.canister), '#2a2d33', 0.8);
  if (!f) { circ(ctx, -8.5, 0, 1.6, '#2a2d33'); line(ctx, -12, -2, -5, -2, 0.5, '#2a2d33'); line(ctx, -12, 2, -5, 2, 0.5, '#2a2d33'); }
  ell(ctx, 0, 0, 7.4, 11.4, coat);
  if (!f) {
    ell(ctx, 1, -3, 3.4, 5, pal.coatLight, 0.4);
    line(ctx, -1, -9, -1, 9, 0.5, '#1a1c20', 'butt');
    for (const s of [-1, 1]) {   // mangueiras da máscara ao tanque
      ctx.strokeStyle = pal.hose; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(6.4, s * 2.4); ctx.quadraticCurveTo(2, s * 9.4, -6, s * 4); ctx.stroke();
    }
    for (let i = 0; i < 3; i++) { const k = (tm + i / 3) % 1; smokeBlob(ctx, -11 - k * 8, Math.sin(i * 2.1 + tm * 2) * 3, 3 + k * (4 + sp * 3), pal.smoke, 0.7 * (1 - k)); }  // fumaça saindo
    smokeBlob(ctx, -2, -10.4, 3.2, pal.smoke, 0.5); smokeBlob(ctx, -2, 10.4, 3.2, pal.smoke, 0.5);
  }
  // cabeça: capuz liso + máscara de gás
  const hx = 3.4;
  circ(ctx, hx, 0, 5.4, coat);
  if (!f) {
    circ(ctx, hx - 0.8, 0, 4.4, pal.coatLight);
    line(ctx, hx - 5, 0, hx + 0.5, 0, 0.5, '#1a1c20', 'butt');
    ell(ctx, hx + 4.2, 0, 3.4, 4.4, pal.mask);                                    // máscara
    for (const s of [-1, 1]) { glow(ctx, hx + 4.4, s * 2.4, 3.6, pal.lens, 0.55); circ(ctx, hx + 4.4, s * 2.4, 1.5, pal.lens); circ(ctx, hx + 4.8, s * 2.4 - 0.4, 0.5, '#fff6d8'); }
    circ(ctx, hx + 7.2, 0, 1.9, pal.canister); circ(ctx, hx + 7.2, 0, 1, '#2a2d33');   // filtro
  }
  endBody(ctx);
}
