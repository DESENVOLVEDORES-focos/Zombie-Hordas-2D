import { defineAsset } from '../../../../../../shared/assetBase.js';
import { TAU, easeOut, smooth, ell, circ } from '../../../../../../shared/zombieBase.js';

// Língua/tentáculo do Puxador. Origem = raiz (boca), estende para +X.
// params.len = comprimento atual (unid.). Sem params: ciclo estender -> segurar -> recolher.
export default defineAsset({
  id: 'tongue', kind: 'effect', label: 'Língua / tentáculo',
  description: 'Língua longa que se estende até o alvo e recolhe. Use params.len para controlar o comprimento.',
  cell: [96, 24], origin: [4, 12], duration: 1.2, frames: 10, loop: false,
  draw(ctx, t, p = {}) {
    const len = p.len ?? 76 * (t < 0.45 ? easeOut(t / 0.45) : t < 0.6 ? 1 : 1 - smooth((t - 0.6) / 0.4));
    if (len < 1.5) return;
    const ph = p.ph ?? t * TAU, n = 16, slack = Math.max(0, 1 - len / 70), top = [], bot = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, x = u * len, y = Math.sin(u * 7 - ph * 2) * (1.2 + 3.4 * slack) * Math.min(1, u * 3);
      const w = 2.4 - u * 0.9;
      top.push([x, y - w]); bot.push([x, y + w]);
    }
    const strip = (c, k) => {
      ctx.fillStyle = c; ctx.beginPath();
      top.forEach(([x, y], i) => (i ? ctx.lineTo(x, y * k) : ctx.moveTo(x, y * k)));
      for (let i = n; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1] * k);
      ctx.closePath(); ctx.fill();
    };
    strip('#a33656', 1); strip('#d9577a', 0.7);
    ctx.strokeStyle = 'rgba(255,200,215,0.7)'; ctx.lineWidth = 0.6; ctx.beginPath();
    top.forEach(([x, y], i) => { const yy = y + 1; if (i) ctx.lineTo(x, yy); else ctx.moveTo(x, yy); }); ctx.stroke();
    const tip = top[n], tb = bot[n], cy = (tip[1] + tb[1]) / 2;
    ell(ctx, len + 1, cy, 3.4, 3.2, '#e86a8c');           // ponta pegajosa
    circ(ctx, len + 2, cy - 0.8, 1, '#ffd1de');
  },
});
