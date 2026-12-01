// Gritador (Raro) — pose de grito: peito estufado, braços abertos com garras, cabelo
// selvagem jogado para trás, olhos fechados com força e uma boca ENORME com a garganta
// brilhando. `charge` infla o peito (inspirar), `mouth` abre a boca.
import { beginBody, endBody, ell, circ, line, limb, poly, glow, fl } from '../../../../shared/zombieBase.js';
import { palette } from './palette.js';

export function drawScreamer(ctx, z, pal = palette) {
  const b = beginBody(ctx, z, { shadow: [0, 3, 13, 11] });
  if (!b) return;
  const ph = z.walk, m = z.mouth, c = z.charge, f = b.flash, tm = z.time * 6;
  const skin = fl(z, pal.skin), blouse = fl(z, pal.blouse);

  for (const s of [-1, 1]) {   // braços bem abertos, garras abertas
    const hx = 5 + z.swing * 8 + Math.sin(ph + (s > 0 ? Math.PI : 0)) * 2 + c * 1.5, hy = s * (14.5 + c * 2.5);
    limb(ctx, 0, s * 8, hx, hy, s * 2, 3.2, blouse);
    circ(ctx, hx, hy, 1.9, skin);
    if (!f) for (const k of [-1.6, -0.5, 0.6, 1.7]) line(ctx, hx, hy, hx + 3.6, hy + s * 0.6 + k * 1.1, 0.8, pal.nail);
  }
  ell(ctx, 0, 0, 7 * (1 + c * 0.14), 11 * (1 + c * 0.1), blouse);
  if (!f) {
    poly(ctx, [[-3, -9], [-1, -6], [-4, -5]], pal.blouseDark); poly(ctx, [[-2, 8], [0, 5.4], [-4, 4.4]], pal.blouseDark);   // rasgos
    ell(ctx, 1.6, 0, 1.4, 4.4, pal.vein);
  }
  const hx = 3.8;
  if (!f) {   // cabelo selvagem para trás
    for (let i = -5; i <= 5; i++) {
      const a = Math.PI + i * 0.2, L = 9 + (Math.abs(i) % 3) * 2 + Math.sin(tm + i) * 1.2;
      ctx.strokeStyle = pal.hair; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(hx - 2 + Math.cos(a) * 3, Math.sin(a) * 4);
      ctx.quadraticCurveTo(hx + Math.cos(a) * L * 0.6, Math.sin(a) * L * 0.8 + Math.sin(tm + i) * 1.5, hx - 2 + Math.cos(a) * L, Math.sin(a) * L * 0.95);
      ctx.stroke();
    }
  }
  ell(ctx, hx, 0, 5.4, 5.6, skin);
  if (!f) {
    for (const s of [-1, 1]) {   // olhos fechados com força (chevrons) e veias na testa
      ctx.strokeStyle = '#2a1a22'; ctx.lineWidth = 0.9; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(hx + 1.6, s * 4.2); ctx.lineTo(hx + 3.4, s * 2.8); ctx.lineTo(hx + 1.8, s * 1.8); ctx.stroke();
      line(ctx, hx - 1.4, s * 1.4, hx - 0.2, s * 3.2, 0.5, pal.vein);
    }
    const mw = 1.6 + m * 3.3, mh = 2.4 + m * 2.9;
    if (m > 0.35) glow(ctx, hx + 6, 0, 9 + m * 5, pal.throat, 0.45 * m);
    ell(ctx, hx + 4.4, 0, mw, mh, pal.mouth);
    ell(ctx, hx + 5, 0, mw * 0.66, mh * 0.66, pal.throat);
    for (let i = -3; i <= 3; i++) { const a = i * 0.36; const x = hx + 4.4 + Math.cos(a) * mw, y = Math.sin(a) * mh; poly(ctx, [[x, y - 0.6], [x - 1.2, y], [x, y + 0.6]], pal.teeth); }
  }
  endBody(ctx);
}
