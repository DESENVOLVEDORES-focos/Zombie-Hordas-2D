import { defineAsset } from '../../../../../shared/assetBase.js';
import { TAU, rng, easeOut, seg, glow } from '../../../../../shared/zombieBase.js';

// Onda de choque do golpe ESPECIAL do Demolidor: anéis grossos em semicírculo à frente
// e rachaduras profundas em leque. Origem = ponto de impacto dos punhos; frente = +X.
export default defineAsset({
  id: 'slam-shockwave', kind: 'effect', label: 'Onda de choque do esmagamento',
  description: 'Semicírculos de choque e rachaduras em leque projetados para a frente.',
  cell: [140, 130], origin: [14, 65], duration: 0.9, frames: 10, loop: false,
  draw(ctx, t) {
    const k = easeOut(seg(t, 0, 0.75)), fade = 1 - seg(t, 0.6, 1), R = rng(12);
    glow(ctx, 0, 0, 26 * (1 + k), '#ffcf70', 0.7 * (1 - seg(t, 0, 0.3)));
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < 3; i++) {
      const r = (14 + 100 * k) * (1 - i * 0.18); if (r < 2) continue;
      ctx.strokeStyle = `rgba(255,${210 - i * 30},${140 - i * 30},${(0.95 - i * 0.2) * fade})`; ctx.lineWidth = (7 - i * 2) * (1 - t * 0.5);
      ctx.beginPath(); ctx.arc(0, 0, r, -1.25, 1.25); ctx.stroke();
    }
    ctx.strokeStyle = '#1a140e';
    for (let i = 0; i < 9; i++) {
      const a = -1.2 + (i / 8) * 2.4, L = (36 + R() * 40) * k; ctx.lineWidth = 2.6 - (i % 3) * 0.7;
      ctx.beginPath(); ctx.moveTo(0, 0);
      for (let s = 1; s <= 4; s++) { const d = (L * s) / 4, o = (R() - 0.5) * 6; ctx.lineTo(Math.cos(a) * d - Math.sin(a) * o, Math.sin(a) * d + Math.cos(a) * o); }
      ctx.stroke();
    }
  },
});
