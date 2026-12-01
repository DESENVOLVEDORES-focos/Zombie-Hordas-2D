// Elétrico (EMP) — eletricista de capacete amarelo com lanterna, colete refletivo e duas
// bobinas de cobre nos ombros que soltam arcos. Cabelo arrepiado por eletricidade estática,
// olhos ciano e dentes cerrados. `special` (0..1) intensifica brilho e arcos.
import { beginBody, endBody, ell, circ, line, rrect, glow, fl } from '../../../shared/zombieBase.js';
import { bolt } from '../../../shared/fx.js';
import { palette } from './palette.js';

export function drawElectric(ctx, z, pal = palette) {
  const b = beginBody(ctx, z, { shadow: [1, 3, 12, 10] });
  if (!b) return;
  const ph = z.walk, sp = z.special, f = b.flash, seed = Math.floor(z.time * 12);
  const skin = fl(z, pal.skin), cov = fl(z, pal.coverall);
  const reach = 6 + z.swing * 9;

  for (const s of [-1, 1]) {
    const hx = reach + Math.sin(ph + (s > 0 ? Math.PI : 0)) * 2.6;
    line(ctx, 0, s * 8.4, hx, s * 8.4, 3.8, cov);
    circ(ctx, hx, s * 8.4, 2.2, fl(z, pal.glove));
    if (!f && (z.swing > 0.3 || sp > 0.3)) bolt(ctx, hx + 1, s * 8.4, hx + 4 + (seed % 3), s * 8.4 + ((seed % 5) - 2) * 2, seed + s, 0.7, '#bff6ff', 1.6);
  }
  ell(ctx, 0, 0, 7.2, 11.2, cov);
  ell(ctx, 0.4, 0, 6.2, 10, fl(z, pal.vest));                                   // colete refletivo
  if (!f) {
    line(ctx, -2.2, -9.4, -2.2, 9.4, 1, pal.vestStripe, 'butt'); line(ctx, 2.4, -9, 2.4, 9, 1, pal.vestStripe, 'butt');
    rrect(ctx, 3.4, 4.6, 3, 3.2, 0.6, pal.coil);                                // ferramenta no cinto
  }
  // bobinas de cobre nos ombros + arcos entre elas
  for (const s of [-1, 1]) {
    const cx = -4.6, cy = s * 7;
    if (!f) glow(ctx, cx, cy, 6 + sp * 5, pal.coilGlow, 0.35 + sp * 0.35);
    circ(ctx, cx, cy, 3, fl(z, pal.coil)); circ(ctx, cx, cy, 2, '#8a5410'); circ(ctx, cx, cy, 1.2, fl(z, pal.coil));
    if (!f) circ(ctx, cx, cy, 0.7 + sp * 0.5, '#e8ffff');
  }
  if (!f) {
    bolt(ctx, -4.6, -7, -4.6, 7, seed, 0.8 + sp * 0.5, '#bff6ff', 2.4);
    if (sp > 0.2) { bolt(ctx, -4.6, -7, -12 - sp * 4, -11, seed + 3, 0.7, '#bff6ff', 2); bolt(ctx, -4.6, 7, -12 - sp * 4, 11, seed + 7, 0.7, '#bff6ff', 2); }
  }
  // cabeça com capacete
  const hx = 3.4;
  ell(ctx, hx, 0, 5, 5.2, skin);
  if (!f) {
    for (let i = -4; i <= 4; i++) { const a = Math.PI * 0.5 + i * 0.38 + (i < 0 ? 0 : 0); line(ctx, hx - 1.8 + Math.cos(a) * 4.9 * 0.0, Math.sin(a) * 5, hx - 1.8 + Math.cos(i * 0.4) * -1, Math.sin(a) * 7.6, 0.8, pal.hair); }
    for (const s of [-1, 1]) { glow(ctx, hx + 3.9, s * 2.3, 3, pal.eye, 0.55); circ(ctx, hx + 3.9, s * 2.3, 0.95, pal.eye); }
    line(ctx, hx + 4.8, -1.5, hx + 4.8, 1.5, 0.9, '#f0f0e8', 'butt');
  }
  circ(ctx, hx - 1.8, 0, 4.3, fl(z, pal.hat));
  ctx.strokeStyle = fl(z, pal.hatDark); ctx.lineWidth = 0.7; ctx.beginPath(); ctx.arc(hx - 1.8, 0, 5, -1.5, 1.5, false); ctx.stroke();
  if (!f) { line(ctx, hx - 5.6, 0, hx + 2, 0, 0.8, pal.hatDark, 'butt'); glow(ctx, hx + 2.2, 0, 4, pal.lamp, 0.6); circ(ctx, hx + 2.2, 0, 1.3, pal.lamp); }
  endBody(ctx);
}
