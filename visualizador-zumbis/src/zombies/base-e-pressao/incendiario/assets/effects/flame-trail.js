import { defineAsset } from '../../../../../shared/assetBase.js';
import { TAU, rng, ell } from '../../../../../shared/zombieBase.js';
import { fireBlob } from '../../../../../shared/fx.js';

// Rastro de chamas deixado no chão. `params.life` (0..1) controla o crescimento/apagar.
export default defineAsset({
  id: 'flame-trail', kind: 'effect', label: 'Rastro de chamas',
  description: 'Um trecho de chão em chamas; várias cópias formam o rastro. params.life = 1 (aceso) -> 0 (apagado).',
  cell: [28, 28], duration: 0.6, frames: 8, loop: true,
  draw(ctx, t, p = {}) {
    const life = p.life ?? 1, ph = t * TAU, R = rng(p.seed ?? 8);
    ell(ctx, 0, 1, 10 * life, 8 * life, `rgba(25,15,10,${0.55 * life})`);
    for (let i = 0; i < 4; i++) fireBlob(ctx, (R() - 0.5) * 11, (R() - 0.5) * 9, (3.6 + R() * 2) * life, ph + i * 1.3, 30 + i, life);
  },
});
