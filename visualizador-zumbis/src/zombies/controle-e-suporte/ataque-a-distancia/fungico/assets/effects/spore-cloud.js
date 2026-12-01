import { defineAsset } from '../../../../../../shared/assetBase.js';
import { TAU, rng, circ, glow } from '../../../../../../shared/zombieBase.js';

// Nuvem de esporos do Fúngico. params.k (0..1) = quanto os esporos já se espalharam.
export default defineAsset({
  id: 'spore-cloud', kind: 'effect', label: 'Nuvem de esporos',
  description: 'Esporos verdes que flutuam em espiral; contaminação visual. params.k controla a dispersão.',
  cell: [60, 60], duration: 1.6, frames: 8, loop: true,
  draw(ctx, t, p = {}) {
    const k = p.k ?? 1, ph = t * TAU, R = rng(17);
    glow(ctx, 0, 0, 24 * (0.4 + 0.6 * k), '#9be85a', 0.25);
    for (let i = 0; i < 30; i++) {
      const a = R() * TAU, d = (4 + R() * 20) * (0.35 + 0.65 * k), sw = Math.sin(ph + i) * 2.2;
      const x = Math.cos(a + ph * 0.15) * d + sw, y = Math.sin(a + ph * 0.15) * d + Math.cos(ph + i * 1.3) * 1.6;
      circ(ctx, x, y, 0.8 + R() * 1.5, i % 3 ? '#b9f27a' : '#e6ffb0');
    }
  },
});
