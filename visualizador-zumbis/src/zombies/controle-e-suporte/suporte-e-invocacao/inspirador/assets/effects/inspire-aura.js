import { defineAsset } from '../../../../../../shared/assetBase.js';
import { TAU, easeOut, glow, poly } from '../../../../../../shared/zombieBase.js';

// Aura de inspiração: disco vermelho-dourado com chevrons apontando para fora.
// t = 0 -> 1 expande; params.r fixa o raio; params.ph = fase.
export default defineAsset({
  id: 'inspire-aura', kind: 'effect', label: 'Aura de inspiração',
  description: 'Área vermelho-dourada com chevrons radiais; indica o alcance da fúria inspirada.',
  cell: [140, 140], duration: 1.2, frames: 10, loop: false,
  draw(ctx, t, p = {}) {
    const r = p.r ?? 62 * easeOut(t), ph = p.ph ?? t * TAU * 3;
    if (r < 1) return;
    glow(ctx, 0, 0, r * 1.15, '#ff4a30', 0.5, r * 0.3);
    ctx.fillStyle = 'rgba(255,70,50,0.14)'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,200,90,0.95)'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,120,80,0.55)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(0, 0, r * 0.6, 0, TAU); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + ph * 0.05, k = (ph * 0.16 + i * 0.37) % 1, d = r * (0.3 + 0.6 * k);
      ctx.save(); ctx.translate(Math.cos(a) * d, Math.sin(a) * d); ctx.rotate(a); ctx.globalAlpha *= 1 - k * 0.7;
      poly(ctx, [[-2.4, -3.2], [1.6, 0], [-2.4, 3.2], [-1.2, 0]], '#ffd36b'); ctx.restore();
    }
  },
});
