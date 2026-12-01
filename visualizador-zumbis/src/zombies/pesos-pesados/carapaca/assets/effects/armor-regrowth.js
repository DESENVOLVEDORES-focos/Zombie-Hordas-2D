import { defineAsset } from '../../../../../shared/assetBase.js';
import { TAU, rng, glow, circ, bump } from '../../../../../shared/zombieBase.js';

// Regeneração da armadura: brilho âmbar, bolhas de ichor subindo e contornos de placas
// que se formam. params.k (0..1) = progresso da regeneração (padrão = t).
export default defineAsset({
  id: 'armor-regrowth', kind: 'effect', label: 'Regeneração da armadura',
  description: 'Brilho âmbar com bolhas de ichor e contornos de placas surgindo sobre o corpo.',
  cell: [64, 64], duration: 1.6, frames: 10, loop: false,
  draw(ctx, t, p = {}) {
    const k = p.k ?? t, ph = t * TAU * 3, R = rng(61), a = bump(k, 0, 1) ** 0.5;
    glow(ctx, 0, 0, 30, '#ffb35a', 0.45 * a, 8);
    ctx.strokeStyle = `rgba(255,210,140,${0.8 * a})`; ctx.lineWidth = 0.9;
    for (const [x, y, rx, ry] of [[-8, 0, 4.4, 13.6], [-3, 0, 4.8, 14.8], [2, 0, 4.8, 14.2], [6.4, 0, 3.9, 11.6]]) { ctx.beginPath(); ctx.ellipse(x, y, rx * (0.6 + 0.4 * k), ry * (0.6 + 0.4 * k), 0, 0, TAU); ctx.stroke(); }
    for (let i = 0; i < 14; i++) {
      const x = (R() - 0.5) * 26, y0 = (R() - 0.5) * 26, c = (k * 1.4 + i * 0.07) % 1;
      circ(ctx, x + Math.sin(ph + i) * 1.2, y0 - c * 12, 0.8 + R() * 1.4, `rgba(255,${180 + (i % 3) * 20},90,${0.8 * (1 - c) * a})`);
    }
  },
});
