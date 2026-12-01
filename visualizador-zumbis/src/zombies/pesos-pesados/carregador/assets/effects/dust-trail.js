import { defineAsset } from '../../../../../shared/assetBase.js';
import { rng, circ, easeOut, TAU } from '../../../../../shared/zombieBase.js';

// Nuvem de poeira levantada pelos pés do Carregador (uma "baforada" do rastro).
// t: 0 -> 1 (surge, cresce e some). Várias cópias com idades diferentes formam o rastro.
export default defineAsset({
  id: 'dust-trail', kind: 'effect', label: 'Poeira da arrancada',
  description: 'Baforada de poeira que cresce e some; use várias com idades diferentes.',
  cell: [36, 36], duration: 0.5, frames: 8, loop: false,
  draw(ctx, t) {
    const k = easeOut(t), R = rng(3);
    for (let i = 0; i < 6; i++) {
      const a = R() * TAU, d = (2 + R() * 8) * k;
      circ(ctx, Math.cos(a) * d, Math.sin(a) * d, (3 + R() * 3) * (0.6 + k), `rgba(186,170,142,${0.7 * (1 - t)})`);
    }
  },
});
