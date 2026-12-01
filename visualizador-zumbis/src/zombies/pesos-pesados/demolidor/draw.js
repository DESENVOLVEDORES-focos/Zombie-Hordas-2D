// Demolidor (Colosso) — lenhador brutal: ombros e braços colossais, camisa xadrez, barbão
// e gorro de lã. `swing` projeta os punhos para a frente (golpe normal);
// `charge` (0..1) ergue os dois punhos acima da cabeça (golpe especial): crescem e
// deixam sombra no chão.
import { beginBody, endBody, ell, circ, line, limb, blob, fl } from '../../../shared/zombieBase.js';
import { palette } from './palette.js';

export function drawDemolisher(ctx, z, pal = palette) {
  const b = beginBody(ctx, z, { shadow: [1, 4, 20, 18] });
  if (!b) return;
  const ph = z.walk, f = b.flash, c = z.charge, sw = z.swing, fs = 1 + c * 0.5;
  const skin = fl(z, pal.skin), flannel = fl(z, pal.flannel);

  for (const s of [-1, 1]) {   // braços enormes: manga xadrez + antebraço nu + punho
    const rx = 16 + Math.sin(ph + (s > 0 ? Math.PI : 0)) * 2.4, ry = s * 15.6;
    if (c > 0.05) ell(ctx, rx + 2, ry + 3, 8, 6.4, `rgba(0,0,0,${0.28 * c})`);
    const hx = rx + sw * 12 - c * 8, hy = s * (15.6 - c * 1.6);
    limb(ctx, 0, s * 15, hx, hy, s * 1.6, 8.6, flannel);
    limb(ctx, hx * 0.5, s * 15 + (hy - s * 15) * 0.5, hx, hy, s * 0.8, 7, skin);
    circ(ctx, hx, hy, 5.4 * fs, skin);
    if (!f) { for (const k of [-1.5, -0.5, 0.5, 1.5]) circ(ctx, hx + 4 * fs, hy + k * 2.2 * fs, 1 * fs, '#6f7e5a'); line(ctx, hx + 1, hy - 2, hx + 3, hy + 1, 0.5, pal.scar); }
  }
  // tronco com xadrez
  ell(ctx, 0, 0, 12, 17.4, flannel);
  if (!f) {
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 12, 17.4, 0, 0, 6.3); ctx.clip();
    ctx.strokeStyle = pal.flannelDark; ctx.globalAlpha *= 0.55;
    for (let i = -18; i <= 18; i += 4) { ctx.lineWidth = i % 8 ? 0.8 : 1.6; ctx.beginPath(); ctx.moveTo(i, -18); ctx.lineTo(i, 18); ctx.moveTo(-13, i); ctx.lineTo(13, i); ctx.stroke(); }
    ctx.restore();
    for (const y of [-4.8, 4.8]) line(ctx, -11, y, 10, y, 1.6, pal.strap, 'butt');   // suspensórios
  }
  for (const s of [-1, 1]) { circ(ctx, -0.5, s * 15, 8, flannel); if (!f) { ctx.strokeStyle = pal.flannelDark; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.arc(-0.5, s * 15, 8, 0, 6.3); ctx.stroke(); } }
  // cabeça: bloco, barbão e gorro
  const hx = 7.6;
  ell(ctx, hx, 0, 6.8, 7.2, skin);
  if (!f) {
    blob(ctx, [[hx + 1.2, -5.6], [hx + 6.2, -4.4], [hx + 9, 0], [hx + 6.2, 4.4], [hx + 1.2, 5.6], [hx + 3, 0]], pal.beard);   // barba
    ell(ctx, hx + 8.6, 0.2, 0.9, 1.2, pal.mouth);
  }
  circ(ctx, hx - 2.6, 0, 5.2, fl(z, pal.beanie));
  if (!f) {
    ctx.strokeStyle = pal.beanieBand; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(hx - 2.6, 0, 4.4, -1.4, 1.4); ctx.stroke();
    for (let i = -2; i <= 2; i++) line(ctx, hx - 7, i * 1.8, hx - 3.6, i * 1.8, 0.5, pal.beanieBand, 'butt');
    for (const s of [-1, 1]) { circ(ctx, hx + 2.5, s * 3.4, 1, pal.eye); line(ctx, hx + 1.4, s * 4.6, hx + 3.6, s * 2.4, 1.2, pal.brow); }
  }
  endBody(ctx);
}
