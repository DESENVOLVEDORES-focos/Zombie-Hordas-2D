import { defineAsset } from '../../../../../../shared/assetBase.js';
import { TAU } from '../../../../../../shared/zombieBase.js';

// Ondas do grito: arcos concêntricos em cone saindo da boca (origem), apontando para +X.
export default defineAsset({
  id: 'scream-wave', kind: 'effect', label: 'Ondas do grito',
  description: 'Arcos sonoros que se expandem em cone a partir da boca.',
  cell: [150, 120], origin: [8, 60], duration: 0.7, frames: 8, loop: true,
  draw(ctx, t) {
    ctx.fillStyle = 'rgba(255,120,120,0.10)'; ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.arc(0, 0, 138, -0.62, 0.62); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 5; i++) {
      const k = (t + i / 5) % 1, r = 8 + k * 130, w = 0.35 + k * 0.28;
      ctx.strokeStyle = `rgba(255,${150 + (i % 2) * 60},${120},${(1 - k) * 0.9})`; ctx.lineWidth = 4 * (1 - k) + 0.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 0, r, -w, w); ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,255,${(1 - k) * 0.55})`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(0, 0, r - 2, -w * 0.9, w * 0.9); ctx.stroke();
    }
  },
});
