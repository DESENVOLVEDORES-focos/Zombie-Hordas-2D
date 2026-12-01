import { defineAsset } from '../../../../../shared/assetBase.js';
import { TAU, rng, easeOut, seg, glow, circ } from '../../../../../shared/zombieBase.js';

// Impacto da investida: clarão, onda de choque, linhas de força e fragmentos de parede.
// Origem = ponto de contato; a parede fica em +X.
export default defineAsset({
  id: 'impact-burst', kind: 'effect', label: 'Impacto da investida',
  description: 'Clarão, anel de choque, raios e fragmentos no ponto onde o aríete bate.',
  cell: [80, 80], duration: 0.6, frames: 10, loop: false,
  draw(ctx, t) {
    const R = rng(33), k = easeOut(t), a = 1 - seg(t, 0.3, 1);
    glow(ctx, 0, 0, 22 * (1 + k * 0.5), '#fff0c0', 0.9 * (1 - seg(t, 0, 0.35)));
    ctx.strokeStyle = `rgba(255,255,255,${0.9 * a})`; ctx.lineWidth = 3 * a + 0.5; ctx.beginPath(); ctx.arc(0, 0, 4 + 30 * k, 0, TAU); ctx.stroke();
    ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const an = (i / 14) * TAU + R() * 0.2, d0 = 6 + 8 * k, d1 = d0 + (6 + R() * 14) * k;
      ctx.strokeStyle = `rgba(255,${200 + (i % 2) * 40},140,${a})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(Math.cos(an) * d0, Math.sin(an) * d0); ctx.lineTo(Math.cos(an) * d1, Math.sin(an) * d1); ctx.stroke();
    }
    for (let i = 0; i < 10; i++) {
      const an = -1.5 + (i / 9) * 3 + R() * 0.3 + Math.PI * 0, sp = 12 + R() * 26, d = sp * k; ctx.save(); ctx.translate(-Math.abs(Math.cos(an)) * d, Math.sin(an) * d); ctx.rotate(an + t * 5);
      ctx.fillStyle = i % 2 ? '#8a8c8a' : '#6a6c6a'; ctx.globalAlpha *= a + 0.2; ctx.fillRect(-1.6, -1.1, 3.2, 2.2); ctx.restore();
    }
    circ(ctx, 0, 0, 3 * (1 - t), '#ffffff');
  },
});
