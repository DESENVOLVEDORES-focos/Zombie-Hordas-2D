import { defineAsset } from '../../../../../../shared/assetBase.js';
import { TAU, rng, circ, easeOut, glow } from '../../../../../../shared/zombieBase.js';

// Estouro do ninho: muco rosado e gotas quando as minhocas são liberadas.
export default defineAsset({
  id: 'nest-burst', kind: 'effect', label: 'Estouro do ninho',
  description: 'Anel de muco e gotas rosadas que saem do ninho.',
  cell: [56, 56], duration: 0.7, frames: 8, loop: false,
  draw(ctx, t) {
    const k = easeOut(t), R = rng(9);
    glow(ctx, 0, 0, 10 + 18 * k, '#c98a8a', 0.4 * (1 - t));
    ctx.strokeStyle = `rgba(201,138,138,${0.8 * (1 - t)})`; ctx.lineWidth = 2 * (1 - t) + 0.5;
    ctx.beginPath(); ctx.arc(0, 0, 4 + 20 * k, 0, TAU); ctx.stroke();
    for (let i = 0; i < 14; i++) {
      const a = R() * TAU, d = (5 + R() * 20) * k;
      circ(ctx, Math.cos(a) * d, Math.sin(a) * d, (0.8 + R() * 1.8) * (1 - t * 0.5), i % 3 ? `rgba(217,143,120,${1 - t})` : `rgba(138,58,58,${1 - t})`);
    }
  },
});
