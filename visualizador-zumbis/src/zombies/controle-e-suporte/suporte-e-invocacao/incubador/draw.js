// Incubador — paciente de hospital pálido, careca e de cabeça bulbosa, com veias azuis.
// Nas costas, uma bolsa membranosa carrega cinco ovos. Olhos fundos e negros, boca
// em "o". `special` contrai a bolsa; `charge` > 0.5 indica que um ovo já foi liberado.
import { beginBody, endBody, ell, circ, line, limb, blob, fl } from '../../../../shared/zombieBase.js';
import { palette } from './palette.js';

export const EGG_SLOTS = [[-5.6, -6.4], [-7.2, -1.6], [-5.4, 3.6], [-8.6, 7], [-9, -5.2]];
export const RELEASE_SLOT = EGG_SLOTS[0];

export function drawIncubator(ctx, z, pal = palette) {
  const b = beginBody(ctx, z, { shadow: [0, 3, 12, 10] });
  if (!b) return;
  const ph = z.walk, sp = z.special, m = z.mouth, f = b.flash, tm = z.time * 4;
  const skin = fl(z, pal.skin), gown = fl(z, pal.gown), sac = fl(z, pal.sac);
  const reach = 5 + z.swing * 9, released = z.charge > 0.5;

  for (const s of [-1, 1]) {   // braços finos, abertos como quem embala
    const hx = reach + Math.sin(ph + (s > 0 ? Math.PI : 0)) * 2.2, hy = s * 10.4;
    limb(ctx, 0, s * 7.4, hx, hy, s * 1.8, 2.8, skin);
    if (!f) { ctx.strokeStyle = pal.band; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(hx - 1.6, hy, 1.7, 0, 6.3); ctx.stroke(); }
  }
  ell(ctx, 0, 0, 7, 11.2, gown);
  if (!f) {
    for (let i = 0; i < 5; i++) circ(ctx, -1 + (i % 3) * 2.4, -4 + i * 2, 0.6, pal.gownDark);
    line(ctx, -4, -2, -7.5, -4.6 + Math.sin(tm) * 0.5, 0.7, pal.gownDark); line(ctx, -4, 2, -7.5, 4.6 + Math.sin(tm + 1) * 0.5, 0.7, pal.gownDark);
  }
  // bolsa de ovos nas costas
  const g = 1 + sp * 0.14;
  blob(ctx, [[-2, -10], [-9, -9], [-13, -2], [-13, 5], [-9, 10], [-2, 9]].map(([x, y]) => [x * g, y * g]), sac);
  EGG_SLOTS.forEach(([x, y], i) => {
    if (i === 0 && released) { circ(ctx, x, y, 2.6, '#6a3a3a'); circ(ctx, x, y, 1.6, '#3a1a1a'); return; }   // casca/espaço vazio
    const q = Math.sin(tm + i * 1.7) * 0.35;
    ell(ctx, x + q, y, 3.2 * g, 3.9 * g, fl(z, pal.egg), 0.2 * (i - 2));
    if (!f) { circ(ctx, x + q - 0.8, y - 1, 0.7, pal.eggSpot); circ(ctx, x + q + 0.9, y + 1.1, 0.5, pal.eggSpot); }
  });
  // cabeça bulbosa e careca
  const hx = 3.2;
  ell(ctx, hx, 0, 5.6, 6.3, skin);
  if (!f) {
    ctx.strokeStyle = pal.vein; ctx.lineWidth = 0.5; ctx.lineCap = 'round';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hx - 3, s * 1); ctx.quadraticCurveTo(hx - 1, s * 4, hx + 1.4, s * 5); ctx.moveTo(hx - 2, s * 0.5); ctx.lineTo(hx + 1.5, s * 2.4); ctx.stroke(); }
    for (const s of [-1, 1]) { ell(ctx, hx + 3.3, s * 3.2, 1.5, 1.9, pal.eye); circ(ctx, hx + 3.7, s * 3.2, 0.5, pal.pupil); }
    circ(ctx, hx + 5.2, 0, 1.1 + m * 1.6, pal.mouth);
    circ(ctx, hx - 0.6, -6.2, 1, '#aab29a'); circ(ctx, hx - 0.6, 6.2, 1, '#aab29a');
  }
  endBody(ctx);
}
