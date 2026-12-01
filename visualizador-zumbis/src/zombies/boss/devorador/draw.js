// O Devorador (BOSS) — colosso de carne roxa com uma boca mutante gigantesca e reconhecível:
// lábio carnudo, anéis concêntricos de dentes que giram, garganta brilhante e língua.
// Corpo lobulado, espinhos na coluna, quatro olhos, braços de garras e restos de um
// avental de açougueiro. `mouth` (0..1) abre a boca; `special` (0..1) = sucção (brilho).
// Exceção de tamanho: quadro de 120 x 120 unid. (boss).
import { beginBody, endBody, ell, circ, line, limb, poly, rrect, blob, glow, rgba, fl, TAU } from '../../../shared/zombieBase.js';
import { palette } from './palette.js';

export const MOUTH_X = 22;

const BODY_PTS = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * TAU, n = 1 + 0.07 * Math.sin(i * 2.3) + 0.04 * Math.cos(i * 5.1);
  return [Math.cos(a) * 28 * n, Math.sin(a) * 31 * n];
});

export function drawDevourer(ctx, z, pal = palette) {
  const b = beginBody(ctx, z, { shadow: [2, 7, 38, 36], tilt: 0.3 });
  if (!b) return;
  const ph = z.walk, m = z.mouth, f = b.flash, tm = z.time, sw = z.swing;
  const skin = fl(z, pal.skin), light = fl(z, pal.skinLight);

  for (const s of [-1, 1]) {   // pés com garras
    const fx = -17 + Math.sin(ph + (s > 0 ? Math.PI : 0)) * 5;
    ell(ctx, fx, s * 20, 9, 5.6, skin);
    if (!f) for (const k of [-1, 0, 1]) poly(ctx, [[fx + 6, s * 20 + k * 2.6 - 1], [fx + 12, s * 20 + k * 3.4], [fx + 6, s * 20 + k * 2.6 + 1]], pal.claw);
  }
  for (const s of [-1, 1]) {   // braços grossos com garras
    const hx = 26 + sw * 14 + Math.sin(ph + (s > 0 ? 0 : Math.PI)) * 3, hy = s * 36;
    limb(ctx, 4, s * 25, hx, hy, s * 3, 11, skin);
    circ(ctx, hx, hy, 7, light);
    if (!f) for (const k of [-1.6, -0.5, 0.6, 1.7]) poly(ctx, [[hx + 3, hy + k * 2.4 - 1.2], [hx + 11, hy + k * 3.6], [hx + 3, hy + k * 2.4 + 1.2]], pal.claw);
  }
  blob(ctx, BODY_PTS, skin);
  if (!f) {
    ell(ctx, -6, 0, 17, 21, 'rgba(168,106,106,0.35)');
    // avental de açougueiro esfarrapado
    rrect(ctx, -12, -17, 14, 34, 3, pal.apron);
    for (const [x, y, r] of [[-7, -8, 3.2], [-3, 6, 4], [-9, 10, 2.4]]) circ(ctx, x, y, r, pal.apronStain);
    line(ctx, -11, -16, -20, -26, 1, pal.apron); line(ctx, -11, 16, -20, 26, 1, pal.apron);
    for (let i = 0; i < 5; i++) line(ctx, -12, -13 + i * 7, -14.4, -12 + i * 7, 1, 'rgba(0,0,0,0.25)');
    for (let i = 0; i < 6; i++) { const x = -25 + i * 5.6; poly(ctx, [[x - 1.6, -3], [x + 1, 0], [x - 1.6, 3]], pal.spike); circ(ctx, x - 1, 0, 1.6, pal.spike); }   // espinhos da coluna
    // quatro olhos
    for (const [x, y, r] of [[12, -21, 2.8], [18, -15, 2.2], [12, 21, 2.8], [18, 15, 2.2]]) { circ(ctx, x, y, r + 1, '#3a1a26'); circ(ctx, x, y, r, pal.eye); circ(ctx, x + 0.8, y, r * 0.45, pal.pupil); }
    line(ctx, 8, -24, 16, -19, 1.6, '#3a1a26'); line(ctx, 8, 24, 16, 19, 1.6, '#3a1a26');
  }
  // BOCA GIGANTE
  const rx = 11 + m * 8, ry = 17 + m * 8;
  if (!f && z.special > 0.05) glow(ctx, MOUTH_X + 4, 0, ry * 2.1, '#ff4a5a', 0.3 * z.special);
  ell(ctx, MOUTH_X, 0, rx * 1.2, ry * 1.2, light);
  ell(ctx, MOUTH_X, 0, rx * 1.02, ry * 1.02, '#4a1020');
  ell(ctx, MOUTH_X + 1.5, 0, rx * 0.84, ry * 0.84, pal.mawInner);
  if (!f) {
    glow(ctx, MOUTH_X + 3, 0, ry * 0.9, pal.throat, 0.35 + 0.45 * m + 0.2 * z.special);
    ell(ctx, MOUTH_X + rx * 0.2, 0, rx * 0.5, ry * 0.32, pal.tongue);
    line(ctx, MOUTH_X - rx * 0.1, 0, MOUTH_X + rx * 0.7, 0, 0.8, '#8a2a40', 'butt');
    for (const [n, k, L, w, spd] of [[18, 0.94, 6 + m * 3, 3.6, 0.12], [12, 0.62, 4 + m * 2, 2.6, -0.2]]) {   // anéis de dentes
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + tm * spd, px = MOUTH_X + 1.5 + Math.cos(a) * rx * 0.84 * k, py = Math.sin(a) * ry * 0.84 * k;
        const dx = (MOUTH_X + 1.5 - px), dy = -py, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
        poly(ctx, [[px - uy * w / 2, py + ux * w / 2], [px + ux * L, py + uy * L], [px + uy * w / 2, py - ux * w / 2]], pal.teeth, '#a89a78', 0.4);
      }
    }
    ctx.strokeStyle = 'rgba(40,10,20,0.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(MOUTH_X, 0, rx * 1.2, ry * 1.2, 0, 0, TAU); ctx.stroke();
  }
  endBody(ctx);
}
