import { defineAsset } from '../../../../../../shared/assetBase.js';
import { TAU, rng, blob, circ, glow, easeOut } from '../../../../../../shared/zombieBase.js';

// Poça de ácido deixada pelo glóbulo especial: cresce (params.grow) e borbulha em loop.
export default defineAsset({
  id: 'acid-puddle', kind: 'effect', label: 'Poça de ácido',
  description: 'Poça verde que borbulha e solta vapor. params.grow 0..1 (padrão 1).',
  cell: [64, 64], duration: 1.2, frames: 8, loop: true,
  draw(ctx, t, p = {}) {
    const g = easeOut(p.grow ?? 1), ph = t * TAU, R = rng(6);
    const pts = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * TAU, r = (17 + R() * 6) * g; return [Math.cos(a) * r, Math.sin(a) * r * 0.92]; });
    glow(ctx, 0, 0, 30 * g, '#b6ff3c', 0.25);
    blob(ctx, pts, '#4f9a1c');
    blob(ctx, pts.map(([x, y]) => [x * 0.78, y * 0.78]), '#7fd128');
    blob(ctx, pts.map(([x, y]) => [x * 0.45, y * 0.45]), '#b6ff3c');
    for (let i = 0; i < 6; i++) {
      const k = (Math.sin(ph + i * 1.9) + 1) / 2, a = R() * TAU, d = R() * 12 * g;
      circ(ctx, Math.cos(a) * d, Math.sin(a) * d, (0.8 + k * 1.8) * g, `rgba(235,255,170,${0.4 + k * 0.5})`);
    }
    for (let i = 0; i < 3; i++) { const k = (t + i / 3) % 1; circ(ctx, Math.sin(i * 2.4) * 8, -k * 18, 2 + k * 3, `rgba(190,240,110,${0.35 * (1 - k) * g})`); }
  },
});
