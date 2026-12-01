import { defineAsset } from '../../../../../../shared/assetBase.js';
import { TAU, circ, ell, glow } from '../../../../../../shared/zombieBase.js';

// Projétil do ATAQUE do Cuspidor: gota de ácido rápida e alongada com respingos atrás.
export default defineAsset({
  id: 'acid-spit', kind: 'projectile', label: 'Cuspe ácido (ataque)',
  description: 'Gota alongada de ácido que voa em linha reta. Apenas visual.',
  cell: [34, 20], origin: [22, 10], duration: 0.3, frames: 6, loop: true,
  draw(ctx, t) {
    const ph = t * TAU;
    glow(ctx, 0, 0, 9, '#b6ff3c', 0.4);
    for (let i = 1; i <= 3; i++) circ(ctx, -i * 4.2, Math.sin(ph + i * 1.7) * 1.4, 2.2 - i * 0.4, 'rgba(160,240,50,0.75)');
    ell(ctx, 0, 0, 5.6, 3.1, '#b6ff3c');
    ell(ctx, 0.6, 0, 3.2, 1.7, '#6bbf1d');
    circ(ctx, 1.8, -1, 0.9, '#f2ffcf');
  },
});
