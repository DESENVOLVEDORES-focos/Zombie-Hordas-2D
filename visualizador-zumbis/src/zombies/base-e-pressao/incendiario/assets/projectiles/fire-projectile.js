import { defineAsset } from '../../../../../shared/assetBase.js';
import { TAU, circ } from '../../../../../shared/zombieBase.js';
import { fireBlob } from '../../../../../shared/fx.js';

// Projétil visual de fogo do Incendiário. Aponta para +X, rastro de brasas atrás.
export default defineAsset({
  id: 'fire-projectile', kind: 'projectile', label: 'Projétil de fogo',
  description: 'Bola de fogo com cauda de brasas. Apenas visual.',
  cell: [40, 28], origin: [26, 14], duration: 0.4, frames: 8, loop: true,
  draw(ctx, t) {
    const ph = t * TAU;
    for (let i = 5; i >= 1; i--) circ(ctx, -i * 3.2, Math.sin(ph + i) * 0.9, 4.2 - i * 0.6, i % 2 ? 'rgba(255,106,20,0.75)' : 'rgba(255,160,40,0.7)');
    fireBlob(ctx, 0, 0, 5.4, ph, 21);
  },
});
